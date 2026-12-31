import {
  CompletedWorkout,
  Equipment,
  Exercise,
  Goal,
  MuscleGroup,
  PlannedExercise,
  WorkoutPlan,
  WorkoutRequest,
} from '../models/workout';
import { daysBetween } from './dates';

const SECONDS_PER_REP = 4;
/** Moving to the next exercise and setting it up. */
const CHANGEOVER_SECONDS = 60;
/** A group trained today, yesterday or the day before is left to recover. */
const RECOVERY_DAYS = 2;
const MAX_PER_GROUP = 2;

const SCHEMES: Record<
  Goal,
  { sets: number; reps: number; compoundRest: number; singleRest: number }
> = {
  strength: { sets: 4, reps: 5, compoundRest: 120, singleRest: 90 },
  muscle: { sets: 4, reps: 10, compoundRest: 90, singleRest: 60 },
  endurance: { sets: 3, reps: 20, compoundRest: 45, singleRest: 30 },
};

const WEIGHTS: Equipment[] = ['barbell', 'dumbbell', 'kettlebell', 'cable machine'];

/** After this many days without training, more rest adds no more points. */
const MAX_REST_DAYS = 5;
/** One more than the most goal points (3), so a day of extra rest always counts for more. */
const POINTS_PER_REST_DAY = 4;
/** More than rest and goal points can add together (23), so unused groups always come first. */
const REPEAT_PENALTY = 30;

/**
 * Chooses exercises one at a time until nothing more fits in the time.
 *
 * 1. Keep the exercises the user has the equipment for.
 * 2. Leave out groups trained in the last two days, unless that would leave nothing.
 * 3. Add the best-scoring exercise that still fits, score again, and repeat.
 * 4. On a low-energy day, take one set off each chosen exercise.
 *
 * Step 4 comes last on purpose. With fewer sets from the start, the loop would fill the
 * saved time with more exercises and the workout would not get any lighter.
 */
export function buildWorkout(
  exercises: Exercise[],
  request: WorkoutRequest,
  history: CompletedWorkout[],
): WorkoutPlan {
  const possible = exercises.filter((exercise) =>
    exercise.equipment.every((item) => request.equipment.includes(item)),
  );
  if (possible.length === 0) {
    return {
      exercises: [],
      minutes: 0,
      reasons: ['No exercise in the list can be done with the equipment you chose.'],
    };
  }

  const daysSince = daysSinceTrained(history, request.date);
  const isRecovering = (exercise: Exercise) =>
    (daysSince.get(exercise.group) ?? Infinity) <= RECOVERY_DAYS;
  const rested = possible.filter((exercise) => !isRecovering(exercise));
  const pool = rested.length > 0 ? rested : possible;

  const chosen = chooseExercises(pool, request, daysSince);
  const planned = request.energy === 'low' ? chosen.map(removeOneSet) : chosen;
  const minutes = Math.ceil(totalSeconds(planned) / 60);

  return {
    exercises: planned,
    minutes,
    reasons: [
      `Takes about ${minutes} of your ${request.minutes} minutes, including rest.`,
      ...recoveryReason(possible.filter(isRecovering), rested.length > 0),
      energyReason(request),
    ],
  };
}

function chooseExercises(
  pool: Exercise[],
  request: WorkoutRequest,
  daysSince: Map<MuscleGroup, number>,
): PlannedExercise[] {
  const chosen: PlannedExercise[] = [];
  let secondsLeft = request.minutes * 60;

  while (true) {
    let best: { planned: PlannedExercise; score: number } | null = null;
    for (const exercise of pool) {
      const planned = plan(exercise, request.goal);
      const sameGroup = chosen.filter((item) => item.exercise.group === exercise.group).length;
      const alreadyChosen = chosen.some((item) => item.exercise.id === exercise.id);
      if (alreadyChosen || sameGroup >= MAX_PER_GROUP || seconds(planned) > secondsLeft) {
        continue;
      }
      const score =
        Math.min(daysSince.get(exercise.group) ?? Infinity, MAX_REST_DAYS) * POINTS_PER_REST_DAY +
        goalPoints(exercise, request.goal) -
        sameGroup * REPEAT_PENALTY +
        variation(exercise.id, request.seed);
      if (best === null || score > best.score) {
        best = { planned, score };
      }
    }
    if (best === null) {
      break;
    }
    chosen.push(best.planned);
    secondsLeft -= seconds(best.planned);
  }

  // Compound exercises need the most energy, so they go first.
  return chosen.sort((a, b) => Number(b.exercise.compound) - Number(a.exercise.compound));
}

function plan(exercise: Exercise, goal: Goal): PlannedExercise {
  const { sets, reps, compoundRest, singleRest } = SCHEMES[goal];
  return { exercise, sets, reps, restSeconds: exercise.compound ? compoundRest : singleRest };
}

function removeOneSet(planned: PlannedExercise): PlannedExercise {
  return { ...planned, sets: planned.sets - 1 };
}

/** Rest is counted between sets only; after the last set comes the changeover. */
function seconds({ sets, reps, restSeconds }: PlannedExercise): number {
  return sets * reps * SECONDS_PER_REP + (sets - 1) * restSeconds + CHANGEOVER_SECONDS;
}

function totalSeconds(planned: PlannedExercise[]): number {
  return planned.reduce((total, item) => total + seconds(item), 0);
}

function goalPoints(exercise: Exercise, goal: Goal): number {
  const usesWeights = exercise.equipment.some((item) => WEIGHTS.includes(item));
  switch (goal) {
    case 'strength':
      return (exercise.compound ? 2 : 0) + (usesWeights ? 1 : 0);
    case 'muscle':
      return (exercise.compound ? 1 : 0) + (usesWeights ? 1 : 0);
    case 'endurance':
      return (exercise.compound ? 1 : 0) + (usesWeights ? 0 : 1);
  }
}

/** Days since each group was last trained. Groups that were never trained are not in the map. */
function daysSinceTrained(history: CompletedWorkout[], date: string): Map<MuscleGroup, number> {
  const daysSince = new Map<MuscleGroup, number>();
  for (const workout of history) {
    const days = daysBetween(workout.date, date);
    if (days < 0) {
      continue; // Later than the requested day.
    }
    for (const group of workout.groups) {
      daysSince.set(group, Math.min(days, daysSince.get(group) ?? Infinity));
    }
  }
  return daysSince;
}

/**
 * A number from 0 up to 1 that depends only on the exercise and the seed. All other points
 * are whole numbers, so this decides between equals and can never outweigh a rule.
 */
function variation(id: string, seed: number): number {
  let hash = 2166136261; // FNV-1a hash, followed by a mixing step.
  for (const character of `${seed}:${id}`) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  return ((hash ^ (hash >>> 16)) >>> 0) / 2 ** 32;
}

function recoveryReason(recovering: Exercise[], leftOut: boolean): string[] {
  if (recovering.length === 0) {
    return [];
  }
  const groups = [...new Set(recovering.map((exercise) => exercise.group))].sort().join(', ');
  return [
    leftOut
      ? `Leaves out ${groups}, trained in the last two days.`
      : 'You trained everything available in the last two days, so this starts with what has rested longest. A rest day is a good choice too.',
  ];
}

function energyReason({ energy }: WorkoutRequest): string {
  switch (energy) {
    case 'low':
      return 'You have logged little food for this time of day, so each exercise has one set less.';
    case 'enough':
      return 'You have logged enough food for this time of day, so the sets are not reduced.';
    case 'unknown':
      return 'There is no food logged or no daily target, so food did not change this workout.';
  }
}
