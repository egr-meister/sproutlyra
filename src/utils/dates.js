// Simple, stable date/time helpers.
// Dates: "YYYY-MM-DD" strings. Times: "HH:mm" strings.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function getTodayDate() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function getCurrentTime() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const parts = value.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!Number.isFinite(year) || year < 1970 || year > 9999) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  // Round-trip through Date to reject e.g. Feb 31.
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

export function isValidTimeString(value) {
  return typeof value === 'string' && TIME_RE.test(value);
}

// Add (or subtract) whole days to a YYYY-MM-DD string. Safe fallback: input.
export function addDays(dateStr, delta) {
  if (!isValidDateString(dateStr)) return dateStr ?? '';
  const parts = dateStr.split('-');
  const t = Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const d = new Date(t + delta * 86400000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

// "2026-07-05" -> "Jul 5, 2026". Never throws.
export function formatDisplayDate(dateStr) {
  if (!isValidDateString(dateStr)) return typeof dateStr === 'string' ? dateStr : '';
  const parts = dateStr.split('-');
  const month = MONTHS[Number(parts[1]) - 1] ?? '';
  return `${month} ${Number(parts[2])}, ${Number(parts[0])}`;
}

// Friendly label: Today / Yesterday / formatted date.
export function formatRelativeDate(dateStr) {
  const today = getTodayDate();
  if (dateStr === today) return 'Today';
  if (dateStr === addDays(today, -1)) return 'Yesterday';
  return formatDisplayDate(dateStr);
}
