import type { CalendarEventItem } from "./types";

export const SEOUL_TIME_ZONE = "Asia/Seoul";

export interface WallTime {
  year: number;
  /** 1-12 */
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const MAX_EVENT_DAYS = 31;

const pad2 = (value: number) => String(value).padStart(2, "0");

/* -------------------------------------------------------------------------- */
/* Asia/Seoul (and arbitrary IANA zone) wall-clock helpers via Intl           */
/* -------------------------------------------------------------------------- */

const partsFormatterCache = new Map<string, Intl.DateTimeFormat>();

function getPartsFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = partsFormatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    partsFormatterCache.set(timeZone, formatter);
  }
  return formatter;
}

export function wallTimeAt(
  utcMs: number,
  timeZone: string = SEOUL_TIME_ZONE,
): WallTime {
  const parts = getPartsFormatter(timeZone).formatToParts(new Date(utcMs));
  const values: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") values[part.type] = part.value;
  }
  const hour = Number(values.hour);
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: hour === 24 ? 0 : hour,
    minute: Number(values.minute),
    second: Number(values.second),
  };
}

/** Turns a wall-clock time in `timeZone` into a UTC epoch millisecond. */
export function wallTimeToUtc(
  wall: WallTime,
  timeZone: string = SEOUL_TIME_ZONE,
): number {
  const guess = Date.UTC(
    wall.year,
    wall.month - 1,
    wall.day,
    wall.hour,
    wall.minute,
    wall.second,
  );
  const offsetAt = (utcMs: number) => {
    const p = wallTimeAt(utcMs, timeZone);
    return (
      Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - utcMs
    );
  };
  let utc = guess - offsetAt(guess);
  const refined = guess - offsetAt(utc);
  if (refined !== utc) utc = guess - offsetAt(refined);
  return utc;
}

export function dateKeyInTimeZone(
  utcMs: number,
  timeZone: string = SEOUL_TIME_ZONE,
): string {
  const p = wallTimeAt(utcMs, timeZone);
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)}`;
}

export function timeInTimeZone(
  utcMs: number,
  timeZone: string = SEOUL_TIME_ZONE,
): string {
  const p = wallTimeAt(utcMs, timeZone);
  return `${pad2(p.hour)}:${pad2(p.minute)}`;
}

export function getSeoulTodayKey(now: number = Date.now()): string {
  return dateKeyInTimeZone(now, SEOUL_TIME_ZONE);
}

/* -------------------------------------------------------------------------- */
/* Minimal .ics (RFC 5545) parser: VEVENT, DTSTART/DTEND/DURATION,            */
/* SUMMARY, DESCRIPTION, LOCATION, all-day & timed (Asia/Seoul) events        */
/* -------------------------------------------------------------------------- */

interface IcsProperty {
  name: string;
  params: Record<string, string>;
  value: string;
}

interface IcsDateValue {
  allDay: boolean;
  isUtc: boolean;
  wall: WallTime;
}

function unfoldLines(text: string): string[] {
  const normalized = text.replace(/\r\n?/g, "\n");
  const lines: string[] = [];
  for (const line of normalized.split("\n")) {
    if ((line.startsWith(" ") || line.startsWith("\t")) && lines.length > 0) {
      lines[lines.length - 1] += line.slice(1);
    } else if (line.length > 0) {
      lines.push(line);
    }
  }
  return lines;
}

function splitUnquoted(input: string, separator: string): string[] {
  const parts: string[] = [];
  let current = "";
  let quoted = false;
  for (const ch of input) {
    if (ch === '"') {
      quoted = !quoted;
      current += ch;
      continue;
    }
    if (ch === separator && !quoted) {
      parts.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  parts.push(current);
  return parts;
}

function parsePropertyLine(line: string): IcsProperty | null {
  let quoted = false;
  let colonIndex = -1;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') quoted = !quoted;
    else if (ch === ":" && !quoted) {
      colonIndex = i;
      break;
    }
  }
  if (colonIndex <= 0) return null;
  const head = line.slice(0, colonIndex);
  const value = line.slice(colonIndex + 1);
  const headParts = splitUnquoted(head, ";");
  const name = headParts[0].trim().toUpperCase();
  const params: Record<string, string> = {};
  for (const rawParam of headParts.slice(1)) {
    const eq = rawParam.indexOf("=");
    if (eq <= 0) continue;
    const key = rawParam.slice(0, eq).trim().toUpperCase();
    let paramValue = rawParam.slice(eq + 1).trim();
    if (paramValue.startsWith('"') && paramValue.endsWith('"')) {
      paramValue = paramValue.slice(1, -1);
    }
    params[key] = paramValue;
  }
  return { name, params, value };
}

function unescapeIcsText(value: string): string {
  return value.replace(
    /\\([\\;,nN])/g,
    (_match: string, ch: string) => (ch === "n" || ch === "N" ? "\n" : ch),
  );
}

function parseIcsDateValue(rawValue: string): IcsDateValue | null {
  const value = rawValue.trim();
  const dateOnly = /^(\d{4})(\d{2})(\d{2})$/.exec(value);
  if (dateOnly) {
    return {
      allDay: true,
      isUtc: false,
      wall: {
        year: Number(dateOnly[1]),
        month: Number(dateOnly[2]),
        day: Number(dateOnly[3]),
        hour: 0,
        minute: 0,
        second: 0,
      },
    };
  }
  const dateTime = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/i.exec(
    value,
  );
  if (dateTime) {
    return {
      allDay: false,
      isUtc: Boolean(dateTime[7]),
      wall: {
        year: Number(dateTime[1]),
        month: Number(dateTime[2]),
        day: Number(dateTime[3]),
        hour: Number(dateTime[4]),
        minute: Number(dateTime[5]),
        second: dateTime[6] ? Number(dateTime[6]) : 0,
      },
    };
  }
  return null;
}

function resolveInstant(
  value: IcsDateValue,
  tzid: string | undefined,
  fallbackTimeZone: string,
): number {
  const { wall } = value;
  const utcFromWall = Date.UTC(
    wall.year,
    wall.month - 1,
    wall.day,
    wall.hour,
    wall.minute,
    wall.second,
  );
  if (value.isUtc) return utcFromWall;
  const zone = tzid && tzid.trim() ? tzid.trim() : fallbackTimeZone;
  const zoneUpper = zone.toUpperCase();
  if (zoneUpper === "UTC" || zoneUpper === "GMT") return utcFromWall;
  try {
    return wallTimeToUtc(wall, zone);
  } catch {
    return wallTimeToUtc(wall, fallbackTimeZone);
  }
}

function parseDurationMs(value: string): number | null {
  const match =
    /^(-)?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/i.exec(
      value.trim(),
    );
  if (!match) return null;
  const sign = match[1] ? -1 : 1;
  const weeks = Number(match[2] ?? 0);
  const days = Number(match[3] ?? 0);
  const hours = Number(match[4] ?? 0);
  const minutes = Number(match[5] ?? 0);
  const seconds = Number(match[6] ?? 0);
  const totalSeconds =
    (((weeks * 7 + days) * 24 + hours) * 60 + minutes) * 60 + seconds;
  return sign * totalSeconds * 1000;
}

function addDaysToDateKey(key: string, delta: number): string {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + delta));
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(
    date.getUTCDate(),
  )}`;
}

function compareDateKeys(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function allDayKey(value: IcsDateValue): string {
  return `${value.wall.year}-${pad2(value.wall.month)}-${pad2(value.wall.day)}`;
}

/**
 * Parses `.ics` text into flat, Asia/Seoul-dated calendar items (one item per
 * day for multi-day events). Recurrence rules (RRULE) are not expanded; only
 * the first occurrence is rendered, which matches the minimal-parser slot.
 */
export function parseIcs(
  icsText: string,
  fallbackTimeZone: string = SEOUL_TIME_ZONE,
): CalendarEventItem[] {
  const lines = unfoldLines(icsText);
  const blocks: IcsProperty[][] = [];
  let current: IcsProperty[] | null = null;

  for (const line of lines) {
    const prop = parsePropertyLine(line);
    if (!prop) continue;
    const upperValue = prop.value.trim().toUpperCase();
    if (prop.name === "BEGIN" && upperValue === "VEVENT") {
      current = [];
      continue;
    }
    if (prop.name === "END" && upperValue === "VEVENT") {
      if (current) blocks.push(current);
      current = null;
      continue;
    }
    if (current) current.push(prop);
  }

  const events: CalendarEventItem[] = [];

  blocks.forEach((props, blockIndex) => {
    let uid = "";
    let summary = "";
    let description = "";
    let location = "";
    let dtStart: IcsProperty | undefined;
    let dtEnd: IcsProperty | undefined;
    let duration: IcsProperty | undefined;

    for (const prop of props) {
      switch (prop.name) {
        case "UID":
          uid = unescapeIcsText(prop.value).trim();
          break;
        case "SUMMARY":
          summary = unescapeIcsText(prop.value).trim();
          break;
        case "DESCRIPTION":
          description = unescapeIcsText(prop.value).trim();
          break;
        case "LOCATION":
          location = unescapeIcsText(prop.value).trim();
          break;
        case "DTSTART":
          dtStart = prop;
          break;
        case "DTEND":
          dtEnd = prop;
          break;
        case "DURATION":
          duration = prop;
          break;
        default:
          break;
      }
    }

    if (!dtStart) return;
    const start = parseIcsDateValue(dtStart.value);
    if (!start) return;

    const baseId = uid || `ics-event-${blockIndex + 1}`;
    const makeId = (suffix: string, index: number) =>
      index === 0 ? baseId : `${baseId}-${suffix}`;

    /* ----------------------------- all-day ----------------------------- */
    if (start.allDay) {
      const startKey = allDayKey(start);
      let endKeyExclusive: string | null = null;

      if (dtEnd) {
        const end = parseIcsDateValue(dtEnd.value);
        if (end) {
          if (end.allDay) {
            endKeyExclusive = allDayKey(end);
          } else {
            const endMs = resolveInstant(
              end,
              dtEnd.params.TZID,
              fallbackTimeZone,
            );
            endKeyExclusive = addDaysToDateKey(
              dateKeyInTimeZone(endMs, fallbackTimeZone),
              1,
            );
          }
        }
      } else if (duration) {
        const durationMs = parseDurationMs(duration.value);
        if (durationMs && durationMs > 0) {
          endKeyExclusive = addDaysToDateKey(
            startKey,
            Math.max(1, Math.round(durationMs / 86400000)),
          );
        }
      }

      if (
        !endKeyExclusive ||
        compareDateKeys(endKeyExclusive, startKey) <= 0
      ) {
        endKeyExclusive = addDaysToDateKey(startKey, 1);
      }

      let key = startKey;
      let count = 0;
      while (
        compareDateKeys(key, endKeyExclusive) < 0 &&
        count < MAX_EVENT_DAYS
      ) {
        events.push({
          kind: "event",
          id: makeId(key, count),
          date: key,
          startTime: null,
          endTime: null,
          allDay: true,
          summary,
          description,
          location,
        });
        key = addDaysToDateKey(key, 1);
        count += 1;
      }
      return;
    }

    /* ------------------------------ timed ------------------------------ */
    const startMs = resolveInstant(start, dtStart.params.TZID, fallbackTimeZone);
    let endMs = startMs;

    if (dtEnd) {
      const end = parseIcsDateValue(dtEnd.value);
      if (end) {
        if (end.allDay) {
          const key = allDayKey(end);
          const [year, month, day] = key.split("-").map(Number);
          endMs = wallTimeToUtc(
            { year, month, day, hour: 0, minute: 0, second: 0 },
            fallbackTimeZone,
          );
        } else {
          endMs = resolveInstant(end, dtEnd.params.TZID, fallbackTimeZone);
        }
      }
    } else if (duration) {
      const durationMs = parseDurationMs(duration.value);
      if (durationMs && durationMs > 0) endMs = startMs + durationMs;
    }
    if (endMs < startMs) endMs = startMs;

    const startKey = dateKeyInTimeZone(startMs, fallbackTimeZone);
    const startTime = timeInTimeZone(startMs, fallbackTimeZone);

    if (endMs === startMs) {
      events.push({
        kind: "event",
        id: baseId,
        date: startKey,
        startTime,
        endTime: null,
        allDay: false,
        summary,
        description,
        location,
      });
      return;
    }

    let endKey = dateKeyInTimeZone(endMs, fallbackTimeZone);
    let endTime = timeInTimeZone(endMs, fallbackTimeZone);
    if (endKey !== startKey && endTime === "00:00") {
      endKey = addDaysToDateKey(endKey, -1);
      endTime = "24:00";
    }
    if (compareDateKeys(endKey, startKey) < 0) {
      endKey = startKey;
      endTime = "24:00";
    }

    let key = startKey;
    let count = 0;
    while (
      compareDateKeys(key, endKey) <= 0 &&
      count < MAX_EVENT_DAYS
    ) {
      const isFirst = key === startKey;
      const isLast = key === endKey;
      events.push({
        kind: "event",
        id: makeId(key, count),
        date: key,
        startTime: isFirst ? startTime : null,
        endTime: isLast ? endTime : null,
        allDay: false,
        summary,
        description,
        location,
      });
      key = addDaysToDateKey(key, 1);
      count += 1;
    }
  });

  events.sort((a, b) => {
    const byDate = compareDateKeys(a.date, b.date);
    if (byDate !== 0) return byDate;
    const aTime = a.startTime ?? "00:00";
    const bTime = b.startTime ?? "00:00";
    if (aTime !== bTime) return aTime < bTime ? -1 : 1;
    return a.summary.localeCompare(b.summary, "ko");
  });

  return events;
}
