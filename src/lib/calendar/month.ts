export interface MonthView {
  /** Full year, e.g. 2026 */
  year: number;
  /** 1-12 */
  month: number;
}

export interface MonthCell {
  /** YYYY-MM-DD */
  dateKey: string;
  day: number;
  inMonth: boolean;
}

export const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"] as const;

const WEEKDAY_SHORT = ["일", "월", "화", "수", "목", "금", "토"] as const;

const pad2 = (value: number) => String(value).padStart(2, "0");

export function parseDateKey(key: string): {
  year: number;
  month: number;
  day: number;
} {
  const [year, month, day] = key.split("-").map(Number);
  return { year, month, day };
}

export function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function shiftMonth(view: MonthView, delta: number): MonthView {
  const index = view.year * 12 + (view.month - 1) + delta;
  const year = Math.floor(index / 12);
  const month = (((index % 12) + 12) % 12) + 1;
  return { year, month };
}

/** Sunday-first month grid (0 = 일요일), padded to full weeks. */
export function buildMonthGrid(year: number, month: number): MonthCell[] {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const total = daysInMonth(year, month);
  const cellCount = Math.ceil((firstWeekday + total) / 7) * 7;
  const cells: MonthCell[] = [];
  for (let i = 0; i < cellCount; i += 1) {
    const date = new Date(Date.UTC(year, month - 1, 1 + (i - firstWeekday)));
    const y = date.getUTCFullYear();
    const m = date.getUTCMonth() + 1;
    const d = date.getUTCDate();
    cells.push({
      dateKey: toDateKey(y, m, d),
      day: d,
      inMonth: y === year && m === month,
    });
  }
  return cells;
}

export function weekdayOfDateKey(key: string): number {
  const { year, month, day } = parseDateKey(key);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function formatMonthTitle(view: MonthView): string {
  return `${view.year}년 ${view.month}월`;
}

export function formatDateHeading(key: string): string {
  const { month, day } = parseDateKey(key);
  return `${month}월 ${day}일 (${WEEKDAY_SHORT[weekdayOfDateKey(key)]})`;
}
