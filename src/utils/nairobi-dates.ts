// Kenya is UTC+3 all year (no daylight saving), so a fixed offset is exact.
const NAIROBI_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// "2026-10-30" -> the real moment that day began in Nairobi.
export const dayStart = (isoDate: string): Date => new Date(`${isoDate}T00:00:00+03:00`);

// A real moment -> its calendar date in Nairobi, as "YYYY-MM-DD".
export const nairobiDate = (moment: Date): string =>
  new Date(moment.getTime() + NAIROBI_OFFSET_MS).toISOString().slice(0, 10);

export const todayInNairobi = (): string => nairobiDate(new Date());

// Calendar arithmetic on "YYYY-MM-DD" text. It uses UTC internally only so
// the computer's own time zone can never shift the answer.
export const addDays = (isoDate: string, days: number): string => {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

// The Monday of the week that contains this date.
export const weekStart = (isoDate: string): string => {
  const date = new Date(`${isoDate}T00:00:00Z`);
  const daysSinceMonday = (date.getUTCDay() + 6) % 7; // Sunday is 0, so Monday becomes 0
  date.setUTCDate(date.getUTCDate() - daysSinceMonday);
  return date.toISOString().slice(0, 10);
};

export const monthStart = (isoDate: string): string => `${isoDate.slice(0, 7)}-01`;