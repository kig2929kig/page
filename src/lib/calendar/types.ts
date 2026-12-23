export interface CalendarPostItem {
  kind: "post";
  id: string;
  /** YYYY-MM-DD (Asia/Seoul) */
  date: string;
  /** HH:mm (Asia/Seoul) */
  time: string | null;
  title: string;
  url: string;
  category: string;
}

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

export type CalendarItem = CalendarPostItem | CalendarEventItem;

export interface CalendarSnapshot {
  fetchedAt: string;
  source: string;
  events: CalendarEventItem[];
}
