export interface CalendarEventItem {
  kind: "event";
  id: string;
  /** YYYY-MM-DD (Asia/Seoul) */
  date: string;
  /** HH:mm (Asia/Seoul). null for all-day events or the middle of a multi-day event */
  startTime: string | null;
  endTime: string | null;
  allDay: boolean;
  summary: string;
  description: string;
  location: string;
}

/** Event written by the visitor in this browser (stored in localStorage). */
export interface UserCalendarEvent {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  title: string;
  allDay: boolean;
  /** HH:mm or null */
  startTime: string | null;
  /** HH:mm or null */
  endTime: string | null;
  location: string;
  memo: string;
  color: "blue" | "mint" | "violet" | "coral";
  createdAt: number;
  updatedAt: number;
}

export interface CalendarSnapshot {
  fetchedAt: string;
  source: string;
  events: CalendarEventItem[];
}
