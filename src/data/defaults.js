export const DEFAULT_GOAL_ML = 2000;
export const MAX_GOAL_ML = 10000;
export const MAX_AMOUNT_ML = 5000;
export const MAX_GLASS_VOLUME_ML = 5000;

export function makeDefaultGlasses() {
  const now = new Date().toISOString();
  return [
    {
      id: 'default-small-cup',
      name: 'Small Cup',
      volumeMl: 150,
      colorKey: 'aqua',
      favorite: true,
      custom: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'default-glass',
      name: 'Glass',
      volumeMl: 250,
      colorKey: 'teal',
      favorite: true,
      custom: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'default-bottle',
      name: 'Bottle',
      volumeMl: 500,
      colorKey: 'green',
      favorite: true,
      custom: false,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function makeDefaultReminders() {
  return {
    enabled: true,
    morningEnabled: true,
    afternoonEnabled: true,
    eveningEnabled: true,
  };
}

export function makeDefaultSettings() {
  return {
    onboardingCompleted: false,
    dailyGoalMl: DEFAULT_GOAL_ML,
    compactMode: false,
    reminders: makeDefaultReminders(),
  };
}

export function makeDefaultData() {
  return {
    entries: [],
    glasses: makeDefaultGlasses(),
    settings: makeDefaultSettings(),
  };
}
