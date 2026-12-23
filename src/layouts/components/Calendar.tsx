import { getSeoulTodayKey, parseIcs } from "@/lib/calendar/ics";
import {
  WEEKDAY_LABELS,
  buildMonthGrid,
  formatDateHeading,
  formatMonthTitle,
  parseDateKey,
  shiftMonth,
  weekdayOfDateKey,
  type MonthCell,
  type MonthView,
} from "@/lib/calendar/month";
import type {
  CalendarEventItem,
  UserCalendarEvent,
} from "@/lib/calendar/types";
import { useEffect, useMemo, useState, type FormEvent } from "react";

const STORAGE_KEY = "kimboojang_calendar_events_v1";

type PastelKey = UserCalendarEvent["color"];

interface PastelColor {
  key: PastelKey;
  label: string;
  bg: string;
  text: string;
  dot: string;
  swatch: string;
}

const PASTEL_COLORS: PastelColor[] = [
  {
    key: "blue",
    label: "파스텔 블루",
    bg: "#EBF3FA",
    text: "#2F5E8E",
    dot: "#4A7FB5",
    swatch: "#9CC0E3",
  },
  {
    key: "mint",
    label: "민트",
    bg: "#E7F5EE",
    text: "#2C6B52",
    dot: "#4E9C7D",
    swatch: "#9AD4BC",
  },
  {
    key: "violet",
    label: "바이올렛",
    bg: "#F1ECFA",
    text: "#63509B",
    dot: "#8E75C9",
    swatch: "#B9A7E3",
  },
  {
    key: "coral",
    label: "코랄",
    bg: "#FCEDE8",
    text: "#A9573F",
    dot: "#E08A73",
    swatch: "#F0B3A3",
  },
];

function pastelOf(key: string | undefined): PastelColor {
  return PASTEL_COLORS.find((color) => color.key === key) ?? PASTEL_COLORS[0];
}

type CalendarItem =
  | { kind: "user"; event: UserCalendarEvent }
  | { kind: "event"; event: CalendarEventItem };

interface EventFormState {
  mode: "create" | "edit";
  id: string | null;
  date: string;
  title: string;
  allDay: boolean;
  startTime: string;
  endTime: string;
  location: string;
  memo: string;
  color: PastelKey;
}

interface CalendarProps {
  /** Public .ics snapshot (empty when the slot is not configured) */
  events: CalendarEventItem[];
  icsUrl: string;
  label: string;
  /** Built-time "today" (Asia/Seoul, YYYY-MM-DD) so SSR markup is stable */
  todayKey: string;
}

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function sanitizeStoredEvents(value: unknown): UserCalendarEvent[] {
  if (!Array.isArray(value)) return [];
  const result: UserCalendarEvent[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.id !== "string" || !r.id) continue;
    if (typeof r.date !== "string" || !DATE_KEY_RE.test(r.date)) continue;
    const title = typeof r.title === "string" ? r.title.trim() : "";
    if (!title) continue;
    const color: PastelKey =
      typeof r.color === "string" &&
      PASTEL_COLORS.some((c) => c.key === r.color)
        ? (r.color as PastelKey)
        : "blue";
    result.push({
      id: r.id,
      date: r.date,
      title: title.slice(0, 80),
      allDay: Boolean(r.allDay),
      startTime:
        typeof r.startTime === "string" && TIME_RE.test(r.startTime)
          ? r.startTime
          : null,
      endTime:
        typeof r.endTime === "string" && TIME_RE.test(r.endTime)
          ? r.endTime
          : null,
      location: typeof r.location === "string" ? r.location.slice(0, 80) : "",
      memo: typeof r.memo === "string" ? r.memo.slice(0, 500) : "",
      color,
      createdAt: typeof r.createdAt === "number" ? r.createdAt : Date.now(),
      updatedAt: typeof r.updatedAt === "number" ? r.updatedAt : Date.now(),
    });
  }
  return result;
}

function makeEventId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }
  } catch {
    // fall through to timestamp id
  }
  return `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function timeLabel(item: {
  allDay: boolean;
  startTime: string | null;
  endTime: string | null;
}): string {
  if (item.allDay) return "종일";
  if (item.startTime && item.endTime)
    return `${item.startTime} – ${item.endTime}`;
  if (item.startTime) return item.startTime;
  if (item.endTime) return `~${item.endTime}`;
  return "시간 미정";
}

function itemSortTime(item: CalendarItem): string {
  const event = item.event;
  if (event.allDay) return "00:00";
  return event.startTime ?? "99:99";
}

function itemTitle(item: CalendarItem): string {
  if (item.kind === "user") return item.event.title;
  return item.event.summary || "제목 없는 일정";
}

function sortItems(items: CalendarItem[]): CalendarItem[] {
  return [...items].sort((a, b) => {
    const byTime = itemSortTime(a).localeCompare(itemSortTime(b));
    if (byTime !== 0) return byTime;
    if (a.kind !== b.kind) return a.kind === "user" ? -1 : 1;
    return itemTitle(a).localeCompare(itemTitle(b), "ko");
  });
}

function EventRow({ item, label }: { item: CalendarEventItem; label: string }) {
  const meta = [timeLabel(item), item.location].filter(Boolean).join(" · ");
  return (
    <li className="rounded-xl bg-white p-3 ring-1 ring-[#E8EEF5] md:p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex shrink-0 items-center rounded-full bg-[#F1ECFA] px-2.5 py-1 text-[11px] font-semibold text-[#63509B] md:text-xs">
          {label}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block break-words text-sm font-semibold text-dark md:text-base">
            {item.summary || "제목 없는 일정"}
          </span>
          {meta && (
            <span className="mt-1 block text-xs text-[#64748B] md:text-sm">
              {meta}
            </span>
          )}
          {item.description && (
            <span className="mt-1.5 block whitespace-pre-line break-words text-xs leading-relaxed text-[#64748B] md:text-sm">
              {item.description}
            </span>
          )}
        </span>
      </div>
    </li>
  );
}

const inputClass =
  "w-full rounded-lg border-0 bg-[#F8FAFC] px-3 py-2 text-sm text-dark ring-1 ring-[#E3E9F2] outline-none transition placeholder:text-[#A4B2C4] focus:ring-2 focus:ring-[#8FB5DA]";

export default function Calendar({
  events: initialEvents,
  icsUrl,
  label,
  todayKey: serverTodayKey,
}: CalendarProps) {
  const [todayKey, setTodayKey] = useState(serverTodayKey);
  const [view, setView] = useState<MonthView>(() => {
    const { year, month } = parseDateKey(serverTodayKey);
    return { year, month };
  });
  const [selectedKey, setSelectedKey] = useState<string | null>(serverTodayKey);

  // .ics snapshot from build time (optionally refreshed live below).
  const [icsEvents, setIcsEvents] =
    useState<CalendarEventItem[]>(initialEvents);
  // Visitor-written events: empty for SSR / first paint, loaded from
  // localStorage after hydration to avoid any hydration mismatch.
  const [userEvents, setUserEvents] = useState<UserCalendarEvent[]>([]);
  const [storageLoaded, setStorageLoaded] = useState(false);

  const [form, setForm] = useState<EventFormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [lastColor, setLastColor] = useState<PastelKey>("blue");

  // Re-sync "today" with the visitor's actual date after hydration.
  useEffect(() => {
    const actualToday = getSeoulTodayKey();
    if (actualToday !== serverTodayKey) {
      const { year, month } = parseDateKey(actualToday);
      setTodayKey(actualToday);
      setView({ year, month });
      setSelectedKey(actualToday);
    }
  }, [serverTodayKey]);

  // Load saved events from this browser's localStorage.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        setUserEvents(sanitizeStoredEvents(parsed));
      }
    } catch {
      // Corrupt or unavailable storage: start with an empty calendar.
    }
    setStorageLoaded(true);
  }, []);

  // Persist changes made by the visitor (never before the initial load).
  useEffect(() => {
    if (!storageLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userEvents));
    } catch {
      // Private mode / quota: keep working in memory for this visit.
    }
  }, [userEvents, storageLoaded]);

  // When an .ics URL is wired, try to refresh events live in the browser
  // (works for same-origin proxies such as /api/calendar and CORS-enabled hosts).
  // If the host blocks CORS, the build-time snapshot stays in place.
  useEffect(() => {
    if (!icsUrl) return;
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch(icsUrl, {
          headers: { Accept: "text/calendar, text/plain;q=0.9, */*;q=0.5" },
          cache: "no-store",
        });
        if (!response.ok) return;
        const text = await response.text();
        if (!/BEGIN:VCALENDAR/i.test(text)) return;
        const parsed = parseIcs(text);
        if (!cancelled) setIcsEvents(parsed);
      } catch {
        // CORS/network error: keep the build-time snapshot.
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [icsUrl]);

  const itemsByDate = useMemo(() => {
    const map = new Map<string, CalendarItem[]>();
    const push = (date: string, item: CalendarItem) => {
      const list = map.get(date);
      if (list) list.push(item);
      else map.set(date, [item]);
    };
    for (const event of userEvents) push(event.date, { kind: "user", event });
    for (const event of icsEvents) push(event.date, { kind: "event", event });
    for (const [date, list] of map) map.set(date, sortItems(list));
    return map;
  }, [userEvents, icsEvents]);

  const cells = useMemo(
    () => buildMonthGrid(view.year, view.month),
    [view.year, view.month],
  );

  const selectedItems = selectedKey
    ? (itemsByDate.get(selectedKey) ?? [])
    : [];

  const closeForm = () => {
    setForm(null);
    setFormError(null);
  };

  const handlePrev = () => setView((current) => shiftMonth(current, -1));
  const handleNext = () => setView((current) => shiftMonth(current, 1));
  const handleToday = () => {
    const actualToday = getSeoulTodayKey();
    const { year, month } = parseDateKey(actualToday);
    setTodayKey(actualToday);
    setView({ year, month });
    setSelectedKey(actualToday);
    closeForm();
    setDeleteConfirmId(null);
  };
  const handleSelect = (cell: MonthCell) => {
    setSelectedKey(cell.dateKey);
    if (!cell.inMonth) {
      const { year, month } = parseDateKey(cell.dateKey);
      setView({ year, month });
    }
    closeForm();
    setDeleteConfirmId(null);
  };

  const openCreateForm = () => {
    if (!selectedKey) return;
    setDeleteConfirmId(null);
    setFormError(null);
    setForm({
      mode: "create",
      id: null,
      date: selectedKey,
      title: "",
      allDay: false,
      startTime: "",
      endTime: "",
      location: "",
      memo: "",
      color: lastColor,
    });
  };

  const openEditForm = (event: UserCalendarEvent) => {
    setDeleteConfirmId(null);
    setFormError(null);
    setForm({
      mode: "edit",
      id: event.id,
      date: event.date,
      title: event.title,
      allDay: event.allDay,
      startTime: event.startTime ?? "",
      endTime: event.endTime ?? "",
      location: event.location,
      memo: event.memo,
      color: event.color,
    });
  };

  const handleSubmit = (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault();
    if (!form) return;
    const title = form.title.trim();
    if (!title) {
      setFormError("일정 제목을 입력해 주세요.");
      return;
    }
    const startTime = form.allDay ? null : form.startTime || null;
    const endTime = form.allDay ? null : form.endTime || null;
    if (startTime && endTime && endTime <= startTime) {
      setFormError("종료 시간은 시작 시간보다 늦어야 해요.");
      return;
    }
    const now = Date.now();
    const next: UserCalendarEvent = {
      id: form.id ?? makeEventId(),
      date: form.date,
      title: title.slice(0, 80),
      allDay: form.allDay,
      startTime,
      endTime,
      location: form.location.trim().slice(0, 80),
      memo: form.memo.trim().slice(0, 500),
      color: form.color,
      createdAt: now,
      updatedAt: now,
    };
    if (form.mode === "edit") {
      setUserEvents((current) =>
        current.map((event) =>
          event.id === next.id
            ? { ...next, createdAt: event.createdAt, updatedAt: now }
            : event,
        ),
      );
    } else {
      setUserEvents((current) => [...current, next]);
    }
    setLastColor(form.color);
    setSelectedKey(next.date);
    closeForm();
  };

  const handleDelete = (id: string) => {
    setUserEvents((current) => current.filter((event) => event.id !== id));
    setDeleteConfirmId(null);
    setForm((current) => (current?.id === id ? null : current));
    setFormError(null);
  };

  const navButtonClass =
    "inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#475569] ring-1 ring-[#E3E9F2] transition hover:bg-[#EBF3FA] hover:text-primary hover:ring-[#C7DCEF] md:h-10 md:w-10";

  const isCreateFormOpen = form?.mode === "create";
  const accent = form ? pastelOf(form.color) : PASTEL_COLORS[0];

  return (
    <div>
      {/* toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-1.5 md:gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="이전 달"
            className={navButtonClass}
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12.5 4.5 7 10l5.5 5.5" />
            </svg>
          </button>
          <h2
            className="min-w-[6.5rem] text-center text-lg font-bold text-dark sm:min-w-[7.5rem] md:min-w-[9rem] md:text-2xl"
            aria-live="polite"
          >
            {formatMonthTitle(view)}
          </h2>
          <button
            type="button"
            onClick={handleNext}
            aria-label="다음 달"
            className={navButtonClass}
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7.5 4.5 13 10l-5.5 5.5" />
            </svg>
          </button>
          <button
            type="button"
            onClick={handleToday}
            className="ml-1 inline-flex h-9 items-center rounded-full bg-[#EBF3FA] px-3.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white md:h-10"
          >
            오늘
          </button>
        </div>
        {icsUrl && (
          <div className="flex items-center gap-3 text-xs text-[#64748B] md:gap-4 md:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full bg-[#8E75C9]"
                aria-hidden="true"
              />
              {label}
            </span>
          </div>
        )}
      </div>

      {/* weekday header */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 md:gap-2">
        {WEEKDAY_LABELS.map((weekday, index) => (
          <div
            key={weekday}
            className={cx(
              "pb-1 text-center text-xs font-semibold md:text-sm",
              index === 0
                ? "text-[#C7839C]"
                : index === 6
                  ? "text-[#5C8DBE]"
                  : "text-[#64748B]",
            )}
          >
            {weekday}
          </div>
        ))}
      </div>

      {/* month grid */}
      <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5 md:gap-2">
        {cells.map((cell) => {
          const items = itemsByDate.get(cell.dateKey) ?? [];
          const isToday = cell.dateKey === todayKey;
          const isSelected = cell.dateKey === selectedKey;
          const weekday = weekdayOfDateKey(cell.dateKey);
          const dayNumberClass = isToday
            ? "bg-primary text-white"
            : !cell.inMonth
              ? "text-[#B9C5D4]"
              : weekday === 0
                ? "text-[#C7839C]"
                : weekday === 6
                  ? "text-[#3F73A8]"
                  : "text-dark";
          const cellStateClass = isSelected
            ? "bg-[#EBF3FA] ring-[#8FB5DA] hover:bg-[#EBF3FA] hover:ring-[#8FB5DA]"
            : isToday
              ? "bg-white ring-[#A9C4E0] hover:bg-[#F6FAFE] hover:ring-[#8FB5DA]"
              : cell.inMonth
                ? "bg-white ring-[#EEF3F9] hover:bg-[#F6FAFE] hover:ring-[#C9DCEF]"
                : "bg-[#FAFBFD] ring-[#F1F5F9] hover:bg-[#F3F7FC] hover:ring-[#DCE7F2]";
          return (
            <button
              key={cell.dateKey}
              type="button"
              data-date={cell.dateKey}
              onClick={() => handleSelect(cell)}
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              aria-label={`${cell.dateKey}${items.length ? `, 일정 ${items.length}건` : ""}`}
              className={cx(
                "group relative flex min-h-[3.4rem] min-w-0 flex-col rounded-xl px-1 pb-1.5 pt-1 text-left ring-1 transition sm:min-h-[4.5rem] md:min-h-[6.25rem] md:px-2 md:pb-2 md:pt-1.5",
                cellStateClass,
              )}
            >
              <span className="flex items-center">
                <span
                  className={cx(
                    "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums md:h-7 md:w-7 md:text-sm",
                    dayNumberClass,
                  )}
                >
                  {cell.day}
                </span>
                {isToday && (
                  <span className="ml-auto hidden pr-0.5 text-[10px] font-semibold text-primary md:inline">
                    오늘
                  </span>
                )}
              </span>

              {/* desktop: compact badges */}
              <span className="mt-1 hidden min-w-0 flex-col gap-1 md:flex">
                {items.slice(0, 2).map((item) => {
                  const palette =
                    item.kind === "user"
                      ? pastelOf(item.event.color)
                      : pastelOf("violet");
                  return (
                    <span
                      key={item.event.id}
                      className="flex min-w-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-4"
                      style={{ backgroundColor: palette.bg, color: palette.text }}
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: palette.dot }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{itemTitle(item)}</span>
                    </span>
                  );
                })}
                {items.length > 2 && (
                  <span className="px-1 text-[11px] font-medium leading-4 text-[#7C8BA1]">
                    +{items.length - 2}건
                  </span>
                )}
              </span>

              {/* mobile: compact dot indicators */}
              <span
                className="mt-auto flex items-center justify-center gap-1 pt-1 md:hidden"
                aria-hidden="true"
              >
                {items.slice(0, 3).map((item) => {
                  const palette =
                    item.kind === "user"
                      ? pastelOf(item.event.color)
                      : pastelOf("violet");
                  return (
                    <span
                      key={item.event.id}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: palette.dot }}
                    />
                  );
                })}
                {items.length > 3 && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B9C5D4]" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* storage note */}
      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#8494A8] md:text-sm">
        <span
          className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5D2E0]"
          aria-hidden="true"
        />
        <span>직접 작성한 일정은 현재 브라우저에만 저장됩니다.</span>
      </p>

      {/* day detail */}
      <section
        className="mt-6 rounded-2xl bg-[#F8FAFC] p-4 ring-1 ring-[#E8EEF5] md:p-5"
        aria-live="polite"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-dark md:text-lg">
              {selectedKey
                ? formatDateHeading(selectedKey)
                : "날짜를 선택해 보세요"}
            </h3>
            {selectedKey === todayKey && (
              <span className="inline-flex items-center rounded-full bg-[#EBF3FA] px-2.5 py-0.5 text-xs font-semibold text-primary">
                오늘
              </span>
            )}
          </div>
          {selectedKey && (
            <button
              type="button"
              onClick={isCreateFormOpen ? closeForm : openCreateForm}
              aria-expanded={isCreateFormOpen}
              className="inline-flex h-9 items-center rounded-full bg-[#EBF3FA] px-3.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
            >
              + 일정 추가
            </button>
          )}
        </div>

        {/* inline create / edit form */}
        {form && (
          <form
            onSubmit={handleSubmit}
            className="mb-4 rounded-xl bg-white p-3.5 ring-1 ring-[#DCE7F2] md:p-4"
            style={{ boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-2 text-sm font-bold text-dark md:text-base">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: accent.dot }}
                  aria-hidden="true"
                />
                {form.mode === "edit" ? "일정 수정" : "새 일정 추가"}
              </h4>
              <span className="text-xs text-[#8494A8]">
                {formatDateHeading(form.date)}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-xs font-semibold text-[#64748B]">
                  제목 <span className="text-[#C7839C]">*</span>
                </span>
                <input
                  type="text"
                  name="title"
                  required
                  maxLength={80}
                  autoFocus
                  value={form.title}
                  onChange={(e) =>
                    setForm((current) =>
                      current ? { ...current, title: e.target.value } : current,
                    )
                  }
                  placeholder="예: 치과 예약"
                  className={inputClass}
                />
              </label>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-sm text-[#475569]">
                  <input
                    type="checkbox"
                    name="allDay"
                    checked={form.allDay}
                    onChange={(e) =>
                      setForm((current) =>
                        current
                          ? { ...current, allDay: e.target.checked }
                          : current,
                      )
                    }
                    className="h-4 w-4 rounded border-[#CBD5E1] text-primary accent-[#4A7FB5] focus:ring-[#8FB5DA]"
                  />
                  종일
                </label>
                {!form.allDay && (
                  <>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B]">
                      시작
                      <input
                        type="time"
                        name="startTime"
                        value={form.startTime}
                        onChange={(e) =>
                          setForm((current) =>
                            current
                              ? { ...current, startTime: e.target.value }
                              : current,
                          )
                        }
                        className="rounded-lg border-0 bg-[#F8FAFC] px-2.5 py-1.5 text-sm text-dark ring-1 ring-[#E3E9F2] outline-none focus:ring-2 focus:ring-[#8FB5DA]"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B]">
                      종료
                      <input
                        type="time"
                        name="endTime"
                        value={form.endTime}
                        onChange={(e) =>
                          setForm((current) =>
                            current
                              ? { ...current, endTime: e.target.value }
                              : current,
                          )
                        }
                        className="rounded-lg border-0 bg-[#F8FAFC] px-2.5 py-1.5 text-sm text-dark ring-1 ring-[#E3E9F2] outline-none focus:ring-2 focus:ring-[#8FB5DA]"
                      />
                    </label>
                  </>
                )}
              </div>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[#64748B]">
                  장소 <span className="font-normal text-[#9AA9BC]">(선택)</span>
                </span>
                <input
                  type="text"
                  name="location"
                  maxLength={80}
                  value={form.location}
                  onChange={(e) =>
                    setForm((current) =>
                      current
                        ? { ...current, location: e.target.value }
                        : current,
                    )
                  }
                  placeholder="예: 강남역 2번 출구"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[#64748B]">
                  메모 <span className="font-normal text-[#9AA9BC]">(선택)</span>
                </span>
                <textarea
                  name="memo"
                  rows={2}
                  maxLength={500}
                  value={form.memo}
                  onChange={(e) =>
                    setForm((current) =>
                      current ? { ...current, memo: e.target.value } : current,
                    )
                  }
                  placeholder="잊지 말아야 할 내용"
                  className={cx(inputClass, "resize-y")}
                />
              </label>

              <div className="sm:col-span-2">
                <span className="mb-1.5 block text-xs font-semibold text-[#64748B]">
                  색상
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PASTEL_COLORS.map((color) => {
                    const active = form.color === color.key;
                    return (
                      <button
                        key={color.key}
                        type="button"
                        onClick={() =>
                          setForm((current) =>
                            current ? { ...current, color: color.key } : current,
                          )
                        }
                        aria-pressed={active}
                        className={cx(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ring-1 transition",
                          active ? "ring-[#8FB5DA]" : "ring-[#E3E9F2] hover:ring-[#C7DCEF]",
                        )}
                        style={{
                          backgroundColor: active ? color.bg : "#FFFFFF",
                          color: active ? color.text : "#64748B",
                        }}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: color.swatch }}
                          aria-hidden="true"
                        />
                        {color.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#B25B44] sm:col-span-2"
                >
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="inline-flex h-9 items-center rounded-full bg-white px-3.5 text-sm font-semibold text-[#64748B] ring-1 ring-[#E3E9F2] transition hover:bg-[#F3F7FC] hover:text-dark"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-semibold text-white transition hover:bg-[#3E6C9B]"
                >
                  {form.mode === "edit" ? "수정 저장" : "추가"}
                </button>
              </div>
            </div>
          </form>
        )}

        {selectedItems.length > 0 ? (
          <ul className="space-y-2">
            {selectedItems.map((item) => {
              if (item.kind === "event") {
                return (
                  <EventRow key={item.event.id} item={item.event} label={label} />
                );
              }
              const event = item.event;
              const palette = pastelOf(event.color);
              const confirming = deleteConfirmId === event.id;
              return (
                <li
                  key={event.id}
                  className="rounded-xl bg-white p-3 ring-1 ring-[#E8EEF5] md:p-4"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold md:text-xs"
                      style={{
                        backgroundColor: palette.bg,
                        color: palette.text,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: palette.dot }}
                        aria-hidden="true"
                      />
                      {timeLabel(event)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold text-dark md:text-base">
                        {event.title}
                      </p>
                      {event.location && (
                        <p className="mt-1 break-words text-xs text-[#64748B] md:text-sm">
                          {event.location}
                        </p>
                      )}
                      {event.memo && (
                        <p className="mt-1.5 whitespace-pre-line break-words text-xs leading-relaxed text-[#64748B] md:text-sm">
                          {event.memo}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5 md:gap-1">
                      <button
                        type="button"
                        onClick={() => openEditForm(event)}
                        className="rounded-full px-2.5 py-1.5 text-xs font-semibold text-[#4A7FB5] transition hover:bg-[#EBF3FA]"
                        aria-label={`${event.title} 수정`}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteConfirmId(
                            confirming ? null : event.id,
                          )
                        }
                        className="rounded-full px-2.5 py-1.5 text-xs font-semibold text-[#A26B5B] transition hover:bg-[#FCEDE8]"
                        aria-label={`${event.title} 삭제`}
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                  {confirming && (
                    <div className="mt-2 flex flex-wrap items-center justify-end gap-2 rounded-lg bg-[#FDF2EE] px-2.5 py-2">
                      <span className="text-xs text-[#8A5A4A]">
                        이 일정을 삭제할까요?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(event.id)}
                        className="inline-flex h-7 items-center rounded-full bg-[#C9775F] px-3 text-xs font-semibold text-white transition hover:bg-[#B25B44]"
                      >
                        삭제
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(null)}
                        className="inline-flex h-7 items-center rounded-full bg-white px-3 text-xs font-semibold text-[#64748B] ring-1 ring-[#E3E9F2] transition hover:bg-[#F3F7FC]"
                      >
                        취소
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          !form && (
            <p className="text-sm text-[#64748B]">
              이 날에는 등록된 일정이 없어요. 날짜를 누르고{" "}
              <span className="font-semibold text-[#4A7FB5]">+ 일정 추가</span>
              로 첫 일정을 적어 보세요.
            </p>
          )
        )}
      </section>
    </div>
  );
}
