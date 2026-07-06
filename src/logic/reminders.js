import { makeDefaultReminders } from '../data/defaults';

// In-app reminder cards only. Evaluated while the app is open.
// No system notifications, no background work, no alarms.
export function getReminderMessage({ totalMl, progress, reminders, now }) {
  const settings = reminders && typeof reminders === 'object'
    ? reminders
    : makeDefaultReminders();
  if (settings.enabled !== true) return null;

  const date = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const hour = date.getHours();
  const total = Math.max(0, Number(totalMl) || 0);
  const p = Number.isFinite(progress) ? progress : 0;

  if (settings.eveningEnabled === true && hour >= 19 && p < 1) {
    return 'Add any entries you missed today.';
  }
  if (settings.afternoonEnabled === true && hour >= 16 && p < 0.5) {
    return 'You can add any water entries you remember.';
  }
  if (settings.morningEnabled === true && hour >= 11 && total <= 0) {
    return 'Today’s water log is still empty.';
  }
  return null;
}
