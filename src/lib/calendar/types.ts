export type CalendarEventSource = "holiday" | "public";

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
  /** Origin of the entry: Google holiday .ics snapshot or manually curated public events */
  source?: CalendarEventSource;
  /** Detail chip label override (e.g. "일정" for manual public events) */
  category?: string;
  /** Calendar label override shown in the detail meta line (e.g. "공개 일정") */
  calendarLabel?: string;
}

/** Entry stored in src/data/public-events.json (survives .ics snapshot refreshes). */
export interface PublicCalendarEvent {
  id: string;
  title: string;
  /** YYYY-MM-DD (Asia/Seoul) */
  date: string;
  allDay: boolean;
  /** HH:mm (Asia/Seoul) for timed events; omitted or null for all-day events */
  startTime?: string | null;
  /** HH:mm (Asia/Seoul) for timed events; omitted or null for all-day events */
  endTime?: string | null;
  source: "public";
  category?: string;
  description?: string;
  calendarLabel?: string;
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
