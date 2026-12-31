import {
  CompletedWorkout,
  Equipment,
  Exercise,
  Goal,
  MuscleGroup,
  WorkoutMinutes,
  WorkoutPlan,
  WorkoutRequest,
} from '../models/workout';
import { buildWorkout } from './build-workout';

function exercise(
  id: string,
  group: MuscleGroup,
  compound: boolean,
  equipment: Equipment[] = [],
): Exercise {
  return { id, name: id, group, compound, equipment };
}

const EXERCISES: Exercise[] = [
  exercise('push-up', 'chest', true),
  exercise('bench-press', 'chest', true, ['barbell', 'bench']),
  exercise('fly', 'chest', false, ['dumbbell', 'bench']),
  exercise('superman', 'back', false),
  exercise('pull-up', 'back', true, ['pull-up bar']),
  exercise('row', 'back', true, ['dumbbell']),
  exercise('pike-push-up', 'shoulders', true),
  exercise('lateral-raise', 'shoulders', false, ['dumbbell']),
  exercise('bench-dip', 'arms', false),
  exercise('curl', 'arms', false, ['dumbbell']),
  exercise('squat', 'legs', true),
  exercise('lunge', 'legs', true),
  exercise('back-squat', 'legs', true, ['barbell']),
  exercise('plank-reach', 'core', false),
  exercise('mountain-climber', 'core', true),
];
const FULL_GYM: Equipment[] = ['barbell', 'dumbbell', 'kettlebell', 'bench', 'pull-up bar'];
const ALL_GROUPS: MuscleGroup[] = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core'];

const request: WorkoutRequest = {
  date: '2026-12-31',
  minutes: 45,
  equipment: FULL_GYM,
  goal: 'muscle',
  energy: 'enough',
  seed: 1,
};

const ids = (plan: WorkoutPlan) => plan.exercises.map((item) => item.exercise.id);
const groups = (plan: WorkoutPlan) => plan.exercises.map((item) => item.exercise.group);

describe('buildWorkout', () => {
  describe('time budget', () => {
    const minutes: WorkoutMinutes[] = [20, 30, 45, 60];
    const goals: Goal[] = ['strength', 'muscle', 'endurance'];
    const cases = minutes.flatMap((m) => goals.map((goal) => ({ minutes: m, goal })));

    it.each(cases)('uses most of $minutes minutes for $goal without going over', (change) => {
      const plan = buildWorkout(EXERCISES, { ...request, ...change }, []);
      expect(plan.minutes).toBeLessThanOrEqual(change.minutes);
      expect(plan.minutes).toBeGreaterThanOrEqual(change.minutes * 0.75);
      expect(plan.exercises.length).toBeGreaterThanOrEqual(2);
    });

    it('counts reps, rest between sets and the changeover', () => {
      // 4 sets x 10 reps x 4 s + 3 rests x 90 s + 60 s = 490 s
      expect(buildWorkout([exercise('squat', 'legs', true)], request, []).minutes).toBe(9);
    });

    it('fills the end with a shorter exercise when the best one no longer fits', () => {
      // Strength: 500 s for a compound exercise and 410 s for a single-muscle one.
      const list = [
        ...['a', 'b', 'c', 'd'].map((id, i) => exercise(id, ALL_GROUPS[i], true)),
        exercise('short', 'legs', false),
      ];
      const plan = buildWorkout(list, { ...request, goal: 'strength', minutes: 30 }, []);
      expect(plan.exercises).toHaveLength(3);
      expect(plan.minutes).toBeLessThanOrEqual(30);

      const longer = buildWorkout(list, { ...request, goal: 'strength', minutes: 45 }, []);
      expect(ids(longer)).toContain('short');
    });
  });

  describe('equipment', () => {
    it('uses only bodyweight exercises when there is no equipment', () => {
      const plan = buildWorkout(EXERCISES, { ...request, equipment: [] }, []);
      expect(plan.exercises.length).toBeGreaterThan(0);
      expect(plan.exercises.every((item) => item.exercise.equipment.length === 0)).toBe(true);
    });

    it('needs every item, so a barbell without a bench is not enough', () => {
      const benchPress = [exercise('bench-press', 'chest', true, ['barbell', 'bench'])];
      expect(ids(buildWorkout(benchPress, { ...request, equipment: ['barbell'] }, []))).toEqual([]);
      expect(
        ids(buildWorkout(benchPress, { ...request, equipment: ['bench', 'barbell'] }, [])),
      ).toEqual(['bench-press']);
    });

    it('explains an empty result', () => {
      const plan = buildWorkout([], request, []);
      expect(plan.exercises).toEqual([]);
      expect(plan.minutes).toBe(0);
      expect(plan.reasons[0]).toContain('No exercise');
    });
  });

  describe('recently trained muscles', () => {
    const trained = (date: string, ...trainedGroups: MuscleGroup[]): CompletedWorkout => ({
      date,
      groups: trainedGroups,
    });

    it.each([
      ['today', '2026-12-31', false],
      ['yesterday', '2026-12-30', false],
      ['two days ago', '2026-12-29', false],
      ['three days ago', '2026-12-28', true],
    ])('legs trained %s', (_, date, allowed) => {
      const plan = buildWorkout(EXERCISES, { ...request, minutes: 60 }, [trained(date, 'legs')]);
      expect(groups(plan).includes('legs')).toBe(allowed);
    });

    it('uses the latest workout when a group appears more than once', () => {
      const history = [trained('2026-12-30', 'legs'), trained('2026-12-01', 'legs')];
      const plan = buildWorkout(EXERCISES, { ...request, minutes: 60 }, history);
      expect(groups(plan)).not.toContain('legs');
      expect(plan.reasons.join(' ')).toContain('Leaves out legs');
    });

    it('ignores workouts from after the requested day', () => {
      const history = [trained('2027-01-01', ...ALL_GROUPS)];
      expect(buildWorkout(EXERCISES, request, history)).toEqual(
        buildWorkout(EXERCISES, request, []),
      );
    });

    it('prefers the groups that have rested longest', () => {
      const history = [trained('2026-12-28', 'chest', 'back', 'shoulders', 'arms')];
      const plan = buildWorkout(EXERCISES, { ...request, minutes: 20 }, history);
      expect(groups(plan).sort()).toEqual(['core', 'legs']);
    });

    it('still gives a workout when everything was trained, longest rest first', () => {
      const history = [
        trained('2026-12-30', 'chest', 'back', 'shoulders', 'arms'),
        trained('2026-12-29', 'legs', 'core'),
      ];
      const plan = buildWorkout(EXERCISES, { ...request, minutes: 20 }, history);
      expect(groups(plan).sort()).toEqual(['core', 'legs']);
      expect(plan.reasons.join(' ')).toContain('rest day');
    });

    it('covers new groups before repeating one, and never uses one three times', () => {
      const plan = buildWorkout(EXERCISES, { ...request, minutes: 60 }, []);
      expect(new Set(groups(plan)).size).toBe(6);

      const legsOnly = ['a', 'b', 'c', 'd'].map((id) => exercise(id, 'legs', true));
      expect(buildWorkout(legsOnly, { ...request, minutes: 60 }, []).exercises).toHaveLength(2);
    });
  });

  describe("the day's energy", () => {
    it('keeps the same exercises on a low day but makes the workout shorter', () => {
      const normal = buildWorkout(EXERCISES, request, []);
      const low = buildWorkout(EXERCISES, { ...request, energy: 'low' }, []);
      expect(ids(low)).toEqual(ids(normal));
      expect(low.exercises.map((item) => item.sets)).toEqual(
        normal.exercises.map((item) => item.sets - 1),
      );
      expect(low.minutes).toBeLessThan(normal.minutes);
      expect(low.reasons.join(' ')).toContain('one set less');
    });

    it('does not change the workout when the energy is unknown', () => {
      const unknown = buildWorkout(EXERCISES, { ...request, energy: 'unknown' }, []);
      expect(unknown.exercises).toEqual(buildWorkout(EXERCISES, request, []).exercises);
      expect(unknown.reasons.join(' ')).toContain('food did not change this workout');
    });
  });

  describe('goal and variation', () => {
    it('prefers heavy compound exercises for strength and bodyweight for endurance', () => {
      const legs = EXERCISES.filter((item) => item.group === 'legs');
      const short: WorkoutRequest = { ...request, minutes: 20 };
      const strength = buildWorkout(legs, { ...short, goal: 'strength' }, []);
      const endurance = buildWorkout(legs, { ...short, goal: 'endurance' }, []);
      expect(ids(strength)).toContain('back-squat');
      expect(ids(endurance).sort()).toEqual(['lunge', 'squat']);
    });

    it('puts compound exercises first', () => {
      const order = buildWorkout(EXERCISES, { ...request, minutes: 60 }, []).exercises.map(
        (item) => item.exercise.compound,
      );
      expect(order).toEqual([...order].sort((a, b) => Number(b) - Number(a)));
    });

    it('gives the same workout for the same seed, whatever order the exercises come in', () => {
      const first = buildWorkout(EXERCISES, request, []);
      const again = buildWorkout([...EXERCISES].reverse(), request, []);
      expect(ids(again).sort()).toEqual(ids(first).sort());
    });

    it('gives other workouts for other seeds', () => {
      const results = Array.from({ length: 10 }, (_, seed) =>
        ids(buildWorkout(EXERCISES, { ...request, seed }, [])).join(),
      );
      expect(new Set(results).size).toBeGreaterThan(1);
    });
  });

  it('does not change its inputs', () => {
    const history: CompletedWorkout[] = [{ date: '2026-12-30', groups: ['legs'] }];
    const before = JSON.stringify([EXERCISES, request, history]);
    buildWorkout(EXERCISES, request, history);
    expect(JSON.stringify([EXERCISES, request, history])).toBe(before);
  });
});
