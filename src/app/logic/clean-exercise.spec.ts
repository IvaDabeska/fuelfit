import { cleanExercise } from './clean-exercise';

/** Shortened from the real wger response for exercise 9. */
const kettlebellSwing = {
  id: 9,
  category: { id: 10, name: 'Abs' },
  muscles: [{ id: 11 }, { id: 8 }],
  muscles_secondary: [{ id: 10 }, { id: 6 }],
  equipment: [{ id: 10, name: 'Kettlebell' }],
  license: {
    short_name: 'CC-BY-SA 4',
    url: 'https://creativecommons.org/licenses/by-sa/4.0/deed.en',
  },
  license_author: 'deusinvictus',
  translations: [
    { language: 7, name: 'Swing com kettlebell', description_source: '' },
    { language: 2, name: '2 Handed Kettlebell Swing', description_source: '**1.** Stand tall.' },
  ],
};

describe('cleanExercise', () => {
  it('reads a real exercise in English, grouped by its main muscle', () => {
    expect(cleanExercise(kettlebellSwing)).toEqual({
      id: '9',
      name: '2 Handed Kettlebell Swing',
      group: 'legs',
      compound: true,
      equipment: ['kettlebell'],
      howTo: '1. Stand tall.',
      author: 'deusinvictus',
      license: 'CC-BY-SA 4',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.en',
    });
  });

  it('leaves out exercises without equipment data, like the real hip adduction machine', () => {
    expect(cleanExercise({ ...kettlebellSwing, equipment: [] })).toBeNull();
  });

  it('accepts exercises marked as bodyweight or needing only a mat', () => {
    expect(cleanExercise({ ...kettlebellSwing, equipment: [{ id: 7 }] })?.equipment).toEqual([]);
    expect(cleanExercise({ ...kettlebellSwing, equipment: [{ id: 4 }] })?.equipment).toEqual([]);
  });

  it('leaves out exercises that also need something the user cannot choose', () => {
    const swissBall = { ...kettlebellSwing, equipment: [{ id: 3 }, { id: 5 }] };
    expect(cleanExercise(swissBall)).toBeNull();
  });

  it('falls back to the category when no muscles are listed', () => {
    const noMuscles = { ...kettlebellSwing, muscles: [], muscles_secondary: [] };
    expect(cleanExercise(noMuscles)).toMatchObject({ group: 'core', compound: false });
  });

  it('counts a curl with two arm muscles as a single-muscle exercise', () => {
    const curl = { ...kettlebellSwing, muscles: [{ id: 1 }], muscles_secondary: [{ id: 13 }] };
    expect(cleanExercise(curl)).toMatchObject({ group: 'arms', compound: false });
  });

  it.each([
    ['no English name', { translations: [{ language: 1, name: 'Schwingen' }] }],
    ['cardio', { category: { id: 15 } }],
    ['a held exercise', { translations: [{ language: 2, name: 'Side Plank' }] }],
  ])('leaves out %s', (_, change) => {
    expect(cleanExercise({ ...kettlebellSwing, ...change })).toBeNull();
  });

  it('survives data that is not an exercise', () => {
    expect(cleanExercise(null)).toBeNull();
    expect(cleanExercise({})).toBeNull();
  });
});
