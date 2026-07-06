// Plant stage logic. The plant is a visual metaphor for daily log progress only.
export const STAGES = [
  { key: 'seed', name: 'Seed', description: 'No water entries yet.', minProgress: 0 },
  { key: 'sprout', name: 'Sprout', description: 'Your daily log has started.', minProgress: 0.25 },
  { key: 'leaf', name: 'Leaf', description: 'More entries added today.', minProgress: 0.5 },
  { key: 'bloom', name: 'Bloom', description: 'Daily goal reached.', minProgress: 0.75 },
];

// progress capped at 1 for visuals; real totals are shown separately.
export function getProgress(totalMl, goalMl) {
  const goal = Number(goalMl) > 0 ? Number(goalMl) : 2000;
  const total = Math.max(0, Number(totalMl) || 0);
  return Math.min(total / goal, 1);
}

export function getStage(progress) {
  const p = Number.isFinite(progress) ? Math.max(0, progress) : 0;
  if (p >= 0.75) return STAGES[3];
  if (p >= 0.5) return STAGES[2];
  if (p >= 0.25) return STAGES[1];
  return STAGES[0];
}

export function getStageForDay(totalMl, goalMl) {
  return getStage(getProgress(totalMl, goalMl));
}
