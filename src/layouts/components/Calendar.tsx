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

// Read-only pastel palette for public Google Calendar (.ics) events.
const EVENT_PALETTE = {
  bg: "#F1ECFA",
  text: "#63509B",
  dot: "#8E75C9",
} as const;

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
  const meta = [timeLabel(item), item.location].filter(Boolean).join(" · ");
  return (
    <li className="rounded-xl bg-white p-3 ring-1 ring-[#E8EEF5] md:p-4">
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold md:text-xs"
          style={{ backgroundColor: EVENT_PALETTE.bg, color: EVENT_PALETTE.text }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: EVENT_PALETTE.dot }}
            aria-hidden="true"
          />
          {label}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block break-words text-sm font-semibold text-dark md:text-base">
            {eventTitle(item)}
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
    for (const [date, list] of map) map.set(date, sortEvents(list));
    return map;
  }, [icsEvents]);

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
    "inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#475569] ring-1 ring-[#E3E9F2] transition hover:bg-[#EBF3FA] hover:text-primary hover:ring-[#C7DCEF] md:h-10 md:w-10";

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
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: EVENT_PALETTE.dot }}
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
          const items = eventsByDate.get(cell.dateKey) ?? [];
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
                {items.slice(0, 2).map((item) => (
                  <span
                    key={item.id}
                    className="flex min-w-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-4"
                    style={{
                      backgroundColor: EVENT_PALETTE.bg,
                      color: EVENT_PALETTE.text,
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: EVENT_PALETTE.dot }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{eventTitle(item)}</span>
                  </span>
                ))}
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
                {items.slice(0, 3).map((item) => (
                  <span
                    key={item.id}
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: EVENT_PALETTE.dot }}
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

      {/* connection notice (read-only viewer) */}
      {!icsUrl && (
        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#8494A8] md:text-sm">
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
        </div>

        {selectedEvents.length > 0 ? (
          <ul className="space-y-2">
            {selectedEvents.map((event) => (
              <EventRow key={event.id} item={event} label={label} />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#64748B]">
            등록된 공개 일정이 없습니다.
          </p>
        )}
      </section>
    </div>
  );
}
