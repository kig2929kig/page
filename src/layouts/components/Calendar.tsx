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
import type { CalendarEventItem } from "@/lib/calendar/types";
import { useEffect, useMemo, useState } from "react";

// Read-only palette for the public Google Calendar (.ics) events.
// Statutory public holidays (description "공휴일") stand out in vivid red,
// while observances (description "기념일") stay in a calm soft violet.
const HOLIDAY = {
  badgeBg: "#FEE2E2",
  badgeText: "#B91C1C",
  dot: "#DC2626",
  dateText: "#DC2626",
} as const;
const OBSERVANCE = {
  badgeBg: "#F1ECFA",
  badgeText: "#63509B",
  dot: "#8E75C9",
} as const;
// Manually curated public events (src/data/public-events.json) sit in a crisp
// pastel blue so they read as a third, distinct kind: 공휴일 / 기념일 / 일정.
const PUBLIC_EVENT = {
  badgeBg: "#EBF3FA",
  badgeText: "#1E4E79",
  dot: "#4A7FB5",
  ring: "#C5DBEF",
} as const;

interface CalendarProps {
  /** Public .ics snapshot (empty when the slot is not configured) */
  events: CalendarEventItem[];
  /** Manually curated public events (kept apart from the .ics snapshot) */
  publicEvents: CalendarEventItem[];
  icsUrl: string;
  label: string;
  /** Built-time "today" (Asia/Seoul, YYYY-MM-DD) so SSR markup is stable */
  todayKey: string;
}

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Google's ko.south_korea#holiday feed marks statutory days off as "공휴일". */
function isStatutoryHoliday(event: CalendarEventItem): boolean {
  const firstLine = (event.description ?? "")
    .replace(/\r/g, "")
    .trim()
    .split("\n")[0]
    ?.trim();
  return firstLine === "공휴일";
}

/** Manual public events (public-events.json) are tagged with source "public". */
function isPublicEvent(event: CalendarEventItem): boolean {
  return event.source === "public";
}

function eventPalette(event: CalendarEventItem) {
  if (isPublicEvent(event)) return PUBLIC_EVENT;
  return isStatutoryHoliday(event) ? HOLIDAY : OBSERVANCE;
}

function eventChipLabel(event: CalendarEventItem): string {
  if (isPublicEvent(event)) return event.category || "일정";
  return isStatutoryHoliday(event) ? "공휴일" : "기념일";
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

function eventSortTime(event: CalendarEventItem): string {
  if (event.allDay) return "00:00";
  return event.startTime ?? "99:99";
}

function eventTitle(event: CalendarEventItem): string {
  return event.summary || "제목 없는 일정";
}

function sortEvents(events: CalendarEventItem[]): CalendarEventItem[] {
  return [...events].sort((a, b) => {
    const byTime = eventSortTime(a).localeCompare(eventSortTime(b));
    if (byTime !== 0) return byTime;
    return eventTitle(a).localeCompare(eventTitle(b), "ko");
  });
}

function EventRow({
  item,
  label,
}: {
  item: CalendarEventItem;
  label: string;
}) {
  const isPublic = isPublicEvent(item);
  const holiday = !isPublic && isStatutoryHoliday(item);
  const calendarLabel = isPublic
    ? item.calendarLabel || "공개 일정"
    : label;
  const meta = [calendarLabel, timeLabel(item), item.location]
    .filter(Boolean)
    .join(" · ");
  const chipLabel = eventChipLabel(item);
  return (
    <li
      className={cx(
        "rounded-xl bg-white p-3.5 ring-1 sm:p-4",
        holiday
          ? "ring-[#FECACA]"
          : isPublic
            ? "ring-[#CFE3F5]"
            : "ring-[#E8EEF5]",
      )}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="min-w-0 break-words text-sm font-bold text-dark md:text-base">
          {eventTitle(item)}
        </span>
        <span
          className={cx(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] leading-4",
            holiday
              ? "bg-[#FEE2E2] font-bold text-[#B91C1C]"
              : isPublic
                ? "bg-[#DCEBF8] font-bold text-[#1E4E79]"
                : "bg-[#F1ECFA] font-semibold text-[#63509B]",
          )}
        >
          <span
            className={cx(
              "h-1.5 w-1.5 rounded-full",
              holiday
                ? "bg-[#DC2626]"
                : isPublic
                  ? "bg-[#4A7FB5]"
                  : "bg-[#8E75C9]",
            )}
            aria-hidden="true"
          />
          {chipLabel}
        </span>
      </div>
      {meta && (
        <p className="mt-1 text-xs text-[#475569] md:text-sm">{meta}</p>
      )}
    </li>
  );
}

export default function Calendar({
  events: initialEvents,
  publicEvents,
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

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>();
    const push = (date: string, event: CalendarEventItem) => {
      const list = map.get(date);
      if (list) list.push(event);
      else map.set(date, [event]);
    };
    for (const event of icsEvents) push(event.date, event);
    // Manual public events are merged after the .ics snapshot and never
    // replaced by the live .ics refresh above.
    for (const event of publicEvents) push(event.date, event);
    for (const [date, list] of map) map.set(date, sortEvents(list));
    return map;
  }, [icsEvents, publicEvents]);

  const cells = useMemo(
    () => buildMonthGrid(view.year, view.month),
    [view.year, view.month],
  );

  const selectedEvents = selectedKey
    ? (eventsByDate.get(selectedKey) ?? [])
    : [];

  const handlePrev = () => setView((current) => shiftMonth(current, -1));
  const handleNext = () => setView((current) => shiftMonth(current, 1));
  const handleToday = () => {
    const actualToday = getSeoulTodayKey();
    const { year, month } = parseDateKey(actualToday);
    setTodayKey(actualToday);
    setView({ year, month });
    setSelectedKey(actualToday);
  };
  const handleSelect = (cell: MonthCell) => {
    setSelectedKey(cell.dateKey);
    if (!cell.inMonth) {
      const { year, month } = parseDateKey(cell.dateKey);
      setView({ year, month });
    }
  };

  const navButtonClass =
    "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#334155] ring-1 ring-[#E3E9F2] transition hover:bg-[#EBF3FA] hover:text-primary hover:ring-[#C7DCEF]";
  const todayButtonClass =
    "inline-flex h-10 shrink-0 items-center rounded-full bg-[#EBF3FA] px-4 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white";
  const monthTitleClass =
    "flex-1 text-center text-lg font-bold text-dark sm:text-xl md:min-w-[9rem] md:flex-none md:text-2xl";

  const prevIcon = (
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
  );
  const nextIcon = (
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
  );

  const legend = (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-medium text-[#475569] md:justify-end md:text-sm">
      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-[#C7DCEF]"
          aria-hidden="true"
        />
        오늘
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-2 w-2 rounded-full bg-[#DC2626]"
          aria-hidden="true"
        />
        공휴일
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-2 w-2 rounded-full bg-[#8E75C9]"
          aria-hidden="true"
        />
        기념일
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-2 w-2 rounded-full bg-[#4A7FB5]"
          aria-hidden="true"
        />
        일정
      </span>
    </div>
  );

  return (
    <div>
      {/* toolbar: mobile compact row (‹ title [오늘] ›) with legend underneath */}
      <div className="mb-2 md:hidden">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="이전 달"
            className={navButtonClass}
          >
            {prevIcon}
          </button>
          <h2 className={monthTitleClass} aria-live="polite">
            {formatMonthTitle(view)}
          </h2>
          <button
            type="button"
            onClick={handleToday}
            className="inline-flex h-9 shrink-0 items-center rounded-full bg-[#EBF3FA] px-3.5 text-[13px] font-semibold text-primary transition hover:bg-primary hover:text-white"
          >
            오늘
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="다음 달"
            className={navButtonClass}
          >
            {nextIcon}
          </button>
        </div>
        <div className="mt-2">{legend}</div>
      </div>

      {/* toolbar: desktop single row */}
      <div className="mb-4 hidden md:flex md:items-center md:justify-between md:gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="이전 달"
            className={navButtonClass}
          >
            {prevIcon}
          </button>
          <h2
            className="min-w-[9rem] text-center text-2xl font-bold text-dark"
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
            {nextIcon}
          </button>
          <button
            type="button"
            onClick={handleToday}
            className={cx(todayButtonClass, "ml-1")}
          >
            오늘
          </button>
        </div>
        {(icsUrl || publicEvents.length > 0) && legend}
      </div>

      {/* weekday header */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 md:gap-2">
        {WEEKDAY_LABELS.map((weekday, index) => (
          <div
            key={weekday}
            className={cx(
              "pb-1 text-center text-xs font-semibold md:text-sm",
              index === 0
                ? "text-[#A63D63]"
                : index === 6
                  ? "text-[#2F5D8A]"
                  : "text-[#475569]",
            )}
          >
            {weekday}
          </div>
        ))}
      </div>

      {/* month grid */}
      <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5 md:gap-2">
        {cells.map((cell) => {
          const items = eventsByDate.get(cell.dateKey) ?? [];
          const isToday = cell.dateKey === todayKey;
          const isSelected = cell.dateKey === selectedKey;
          const weekday = weekdayOfDateKey(cell.dateKey);
          const hasHoliday = items.some(isStatutoryHoliday);
          const dayNumberClass = isToday
            ? hasHoliday
              ? "bg-[#DC2626] text-white ring-2 ring-[#FECACA]"
              : "bg-primary text-white"
            : !cell.inMonth
              ? hasHoliday
                ? "text-[#B91C1C]"
                : "text-[#7C8DA6]"
              : hasHoliday
                ? "text-[#DC2626]"
                : weekday === 0
                  ? "text-[#A63D63]"
                  : weekday === 6
                    ? "text-[#2F5D8A]"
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
                "group relative flex h-[3.25rem] min-w-0 flex-col rounded-xl px-1 pb-1.5 pt-1 text-left ring-1 transition sm:h-[4.5rem] sm:pb-2 sm:pt-1.5 md:h-auto md:min-h-[6.25rem] md:px-2 md:pb-2 md:pt-1.5",
                cellStateClass,
              )}
            >
              <span className="flex items-center">
                <span
                  className={cx(
                    "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs tabular-nums md:h-7 md:w-7 md:text-sm",
                    hasHoliday || isToday ? "font-bold" : "font-semibold",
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
                  const isPublic = isPublicEvent(item);
                  const holiday = !isPublic && isStatutoryHoliday(item);
                  const palette = eventPalette(item);
                  return (
                    <span
                      key={item.id}
                      className={cx(
                        "flex min-w-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] leading-4",
                        holiday ? "font-semibold" : isPublic ? "font-semibold" : "font-medium",
                      )}
                      style={{
                        backgroundColor: palette.badgeBg,
                        color: palette.badgeText,
                        boxShadow: isPublic
                          ? `inset 0 0 0 1px ${PUBLIC_EVENT.ring}`
                          : undefined,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: palette.dot }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{eventTitle(item)}</span>
                    </span>
                  );
                })}
                {items.length > 2 && (
                  <span className="px-1 text-[11px] font-semibold leading-4 text-[#475569]">
                    +{items.length - 2}건
                  </span>
                )}
              </span>

              {/* mobile: compact dot indicators */}
              <span
                className="mt-auto flex items-center justify-center gap-1 pt-1 md:hidden"
                aria-hidden="true"
              >
                {items.slice(0, 3).map((item) => (
                  <span
                    key={item.id}
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: eventPalette(item).dot }}
                  />
                ))}
                {items.length > 3 && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B9C5D4]" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {cells.every(
        (cell) =>
          !cell.inMonth || (eventsByDate.get(cell.dateKey) ?? []).length === 0,
      ) && (
        <p
          className="mt-4 text-sm font-medium text-[#475569]"
          aria-live="polite"
        >
          이 달에는 등록된 공개 일정이 없습니다.
        </p>
      )}

      {/* connection notice (read-only viewer) */}
      {!icsUrl && (
        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#475569] md:text-sm">
          <span
            className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5D2E0]"
            aria-hidden="true"
          />
          <span>
            구글 캘린더 공개 일정이 아직 연결되지 않았습니다. 연결 후 이곳에
            읽기 전용으로 표시됩니다.
          </span>
        </p>
      )}

      {/* day detail */}
      <section
        className="mt-4 rounded-2xl bg-[#F8FAFC] p-3.5 ring-1 ring-[#E8EEF5] sm:p-4 md:mt-6 md:p-5"
        aria-live="polite"
      >
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 md:mb-3">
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
        </div>

        {selectedEvents.length > 0 ? (
          <ul className="space-y-2">
            {selectedEvents.map((event) => (
              <EventRow key={event.id} item={event} label={label} />
            ))}
          </ul>
        ) : (
          <p className="text-sm font-medium text-[#475569]">
            등록된 공개 일정이 없습니다.
          </p>
        )}
      </section>
    </div>
  );
}
