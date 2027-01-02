export interface StreakData {
  count: number;
  /** The day of the last completed Rosary, as YYYY-MM-DD. */
  lastDate: string;
  /**
   * True when lastDate is the day on the person's own calendar. Earlier versions
   * saved the UTC day and had no such field.
   */
  localDay?: boolean;
}

export const EMPTY_STREAK: StreakData = { count: 0, lastDate: '' };

/** The day on the person's own calendar, as YYYY-MM-DD. */
export function localDayKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function previousDayKey(date: Date): string {
  // Noon, so that a clock change at midnight cannot land on the wrong day.
  return localDayKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1, 12));
}

/** The days on the person's calendar that the saved day can stand for. */
function possibleDays(streak: StreakData): string[] {
  if (streak.localDay) return [streak.lastDate];
  const start = new Date(`${streak.lastDate}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) return [];
  const end = new Date(`${streak.lastDate}T23:59:59.999Z`);
  return [localDayKey(start), localDayKey(end)];
}

/** The streak after completing a Rosary at the given time. */
export function completeDay(current: StreakData, now: Date): StreakData {
  const today = localDayKey(now);
  const days = possibleDays(current);
  const saved = (count: number): StreakData => ({ count, lastDate: today, localDay: true });
  // A day saved by an earlier version can be read two ways. Take the reading
  // that keeps the streak going, so that updating the app never breaks one.
  if (days.includes(previousDayKey(now))) return saved(current.count + 1);
  if (days.includes(today)) return saved(Math.max(current.count, 1));
  return saved(1);
}

/** Days in a row as of now: zero once a whole day has been missed. */
export function activeCount(streak: StreakData, now: Date): number {
  const days = possibleDays(streak);
  return days.includes(localDayKey(now)) || days.includes(previousDayKey(now)) ? streak.count : 0;
}

export function parseStreak(raw: string | null): StreakData {
  if (!raw) return EMPTY_STREAK;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return EMPTY_STREAK;
    const { count, lastDate, localDay } = value as Record<string, unknown>;
    if (typeof count !== 'number' || !Number.isFinite(count) || typeof lastDate !== 'string') {
      return EMPTY_STREAK;
    }
    return localDay === true ? { count, lastDate, localDay } : { count, lastDate };
  } catch {
    return EMPTY_STREAK;
  }
}
