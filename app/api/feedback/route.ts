// Private feedback after the class: a rating, what helped, what to improve, and an
// optional testimonial with the visitor's own choice about quoting it.
// Written to the TCS-HQ Supabase table public.class_feedback with the anon key, which
// may only INSERT there (no one can read feedback from a browser). Never shown on the
// page, never logged, never sent to analytics. Questionnaire answers never come here.
// No IP address is stored; it is only held in memory for a minute to slow down floods.

import {
  BUILT_OPTIONS,
  FEEDBACK_CONSENT_VERSION,
  FEEDBACK_NAME_MAX,
  LONG_MAX,
  QUOTE_OPTIONS,
  RATINGS,
  ROLE_MAX,
  TESTIMONIAL_MAX,
  oneLine,
  paragraph,
  type Built,
  type FeedbackError,
  type Quote,
} from "@/lib/feedback";
import { QUESTIONS_EVENT } from "@/lib/questions";

const URL_BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_ANON_KEY;

function fail(error: FeedbackError, status: number) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

// Up to 6 responses per address per minute, per server instance (classrooms can share one).
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const list = (recent.get(ip) || []).filter((t) => now - t < 60_000);
  list.push(now);
  recent.set(ip, list);
  if (recent.size > 5000) recent.clear();
  return list.length > 6;
}

export async function POST(request: Request) {
  if (!URL_BASE || !KEY) return fail("unavailable", 503);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("invalid", 400);
  }

  // Hidden field that people never see. Bots fill it; pretend it worked.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return Response.json({ ok: true }, { status: 201 });
  }

  const rating = RATINGS.find((r) => r === body.rating);
  if (!rating) return fail("rating", 400);

  const built = BUILT_OPTIONS.find((b) => b === body.built) ?? null;
  const quote: Quote = QUOTE_OPTIONS.find((q) => q === body.quote) ?? "no";
  const lang = body.lang === "en" ? "en" : "es";

  const useful = paragraph(body.useful, LONG_MAX);
  const improve = paragraph(body.improve, LONG_MAX);
  const testimonial = paragraph(body.testimonial, TESTIMONIAL_MAX);
  const name = oneLine(body.name, FEEDBACK_NAME_MAX);
  const role = oneLine(body.role, ROLE_MAX);
  if (useful === null || improve === null || testimonial === null || name === null || role === null) {
    return fail("invalid", 400);
  }
  if (quote === "name" && !name) return fail("name", 400);

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return fail("busy", 429);

  const row: Record<string, string | number | null> = {
    event: QUESTIONS_EVENT,
    lang,
    rating,
    built: built as Built | null,
    useful: useful || null,
    improve: improve || null,
    testimonial: testimonial || null,
    name: name || null,
    role: role || null,
    quote,
    consent_version: FEEDBACK_CONSENT_VERSION,
  };

  try {
    const res = await fetch(`${URL_BASE}/rest/v1/class_feedback`, {
      method: "POST",
      headers: {
        apikey: KEY,
        Authorization: `Bearer ${KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(row),
      cache: "no-store",
    });
    if (res.ok) return Response.json({ ok: true }, { status: 201 });
    const err = (await res.json().catch(() => ({}))) as { code?: string };
    if (err.code === "P0001") return fail("busy", 429);
    if (err.code === "23514") return fail("invalid", 400);
    return fail("failed", 502);
  } catch {
    return fail("failed", 502);
  }
}
