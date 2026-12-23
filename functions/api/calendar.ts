// Cloudflare Pages Function: GET /api/calendar
//
// Same-origin proxy for the public Google Calendar .ics configured at
// src/config/calendar.json (`icsUrl`), so a browser can refresh events without
// CORS issues: set `icsUrl` to "/api/calendar" to use this endpoint.
//
// NOTE: The Cloudflare Pages dashboard "Direct Upload" (drag & drop of dist/)
// uploads static assets only and does NOT deploy this functions/ directory.
// It becomes active when the project is deployed with `wrangler pages deploy`
// or through the Cloudflare Pages Git integration. Until then, the build-time
// snapshot written by scripts/fetch-calendar.mjs is what the page renders.
import calendarConfig from "../../src/config/calendar.json";
import { parseIcs } from "../../src/lib/calendar/ics";

const ICS_URL =
  typeof calendarConfig.icsUrl === "string" ? calendarConfig.icsUrl.trim() : "";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "public, max-age=300",
};

export async function onRequestGet(): Promise<Response> {
  if (!ICS_URL || ICS_URL.startsWith("/")) {
    return new Response(
      JSON.stringify({ source: "", fetchedAt: new Date().toISOString(), events: [] }),
      { status: 200, headers: JSON_HEADERS },
    );
  }

  try {
    const upstream = await fetch(ICS_URL, {
      headers: { Accept: "text/calendar, text/plain;q=0.9, */*;q=0.5" },
    });
    if (!upstream.ok) throw new Error(`HTTP ${upstream.status}`);
    const text = await upstream.text();
    if (!/BEGIN:VCALENDAR/i.test(text)) {
      throw new Error("응답이 iCalendar(.ics) 형식이 아닙니다.");
    }
    const events = parseIcs(text);
    return new Response(
      JSON.stringify({ source: ICS_URL, fetchedAt: new Date().toISOString(), events }),
      { status: 200, headers: JSON_HEADERS },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        source: ICS_URL,
        fetchedAt: new Date().toISOString(),
        events: [],
        error: error instanceof Error ? error.message : "ics fetch failed",
      }),
      { status: 502, headers: JSON_HEADERS },
    );
  }
}
