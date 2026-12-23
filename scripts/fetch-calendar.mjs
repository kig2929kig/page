#!/usr/bin/env node
// Build-time loader for the /calendar/ public Google Calendar (.ics) slot.
//
// - Reads src/config/calendar.json.
// - If `icsUrl` is empty: writes an empty snapshot (no network call, never fails).
// - If `icsUrl` is set: fetches the .ics, parses it with src/lib/calendar/ics.ts
//   and writes the normalized events to src/data/calendar-events.json so the
//   /calendar/ page ships with live events at build time (no browser CORS issue).
// - Any fetch/parse failure keeps the previous snapshot and still exits 0 so the
//   Astro build is never broken by the calendar slot.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseIcs } from "../src/lib/calendar/ics.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const configPath = path.join(root, "src/config/calendar.json");
const outPath = path.join(root, "src/data/calendar-events.json");
const FETCH_TIMEOUT_MS = 15000;

async function readJson(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    return null;
  }
}

async function main() {
  const config = (await readJson(configPath)) ?? {};
  const icsUrl = typeof config.icsUrl === "string" ? config.icsUrl.trim() : "";
  const previous = await readJson(outPath);
  const stamp = new Date().toISOString();

  let snapshot = { fetchedAt: stamp, source: "", events: [] };

  if (!icsUrl) {
    console.log(
      "[calendar] icsUrl이 비어 있어 공개 일정 0건으로 스냅샷을 초기화합니다(블로그 글 발행일만 표시).",
    );
  } else {
    try {
      const response = await fetch(icsUrl, {
        headers: { Accept: "text/calendar, text/plain;q=0.9, */*;q=0.5" },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      if (!/BEGIN:VCALENDAR/i.test(text)) {
        throw new Error("응답이 iCalendar(.ics) 형식이 아닙니다.");
      }
      const events = parseIcs(text);
      snapshot = { fetchedAt: stamp, source: icsUrl, events };
      console.log(`[calendar] ${icsUrl}에서 일정 ${events.length}건을 불러왔습니다.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`[calendar] .ics 불러오기 실패: ${message}`);
      if (previous && Array.isArray(previous.events) && previous.events.length > 0) {
        snapshot = {
          fetchedAt: previous.fetchedAt ?? "",
          source: icsUrl,
          events: previous.events,
        };
        console.warn(
          `[calendar] 이전 스냅샷(${previous.fetchedAt || "시각 미상"}, ${previous.events.length}건)을 유지합니다.`,
        );
      } else {
        snapshot = { fetchedAt: stamp, source: icsUrl, events: [] };
        console.warn("[calendar] 표시할 일정 없이 빌드를 계속합니다.");
      }
    }
  }

  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
}

main().catch((error) => {
  // Never break `astro build` because of the calendar loader.
  console.warn("[calendar] 예상치 못한 오류:", error);
  process.exitCode = 0;
});
