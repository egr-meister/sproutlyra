import { addDays, getTodayDate, isValidDateString } from '../utils/dates';

// Map of "YYYY-MM-DD" -> total ml for that day. Safe against bad entries.
export function getDailyTotals(entries) {
  const totals = {};
  const list = Array.isArray(entries) ? entries : [];
  for (const entry of list) {
    if (!entry || !isValidDateString(entry.date)) continue;
    const amount = Math.max(0, Number(entry.amountMl) || 0);
    totals[entry.date] = (totals[entry.date] ?? 0) + amount;
  }
  return totals;
}

// Streak: consecutive days where totalMl >= dailyGoalMl.
// If today's goal is not reached yet, today does not extend the streak,
// but it does not break yesterday's run either (the day is not over).
export function calculateStreaks(entries, dailyGoalMl) {
  const goal = Number(dailyGoalMl) > 0 ? Number(dailyGoalMl) : 2000;
  const totals = getDailyTotals(entries);
  const reached = new Set(
    Object.keys(totals).filter((date) => totals[date] >= goal)
  );

  const today = getTodayDate();
  let current = 0;
  let cursor = reached.has(today) ? today : addDays(today, -1);
  let safety = 0;
  while (reached.has(cursor) && safety < 10000) {
    current += 1;
    cursor = addDays(cursor, -1);
    safety += 1;
  }

  let best = 0;
  reached.forEach((date) => {
    // Only start counting from the first day of a run.
    if (reached.has(addDays(date, -1))) return;
    let length = 0;
    let day = date;
    let guard = 0;
    while (reached.has(day) && guard < 10000) {
      length += 1;
      day = addDays(day, 1);
      guard += 1;
    }
    if (length > best) best = length;
  });

  return {
    current,
    best: Math.max(best, current),
    todayReached: reached.has(today),
  };
}
