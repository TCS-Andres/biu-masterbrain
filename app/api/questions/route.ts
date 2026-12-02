// The questions board. The only server route on this page, and the only thing it
// stores: a question, plus a name unless the visitor posts anonymously.
// Questionnaire answers never come here; they stay in the visitor's browser.
//
// Talks to the TCS-HQ Supabase table public.class_questions with the anon key.
// Row level security lets that key add a question and read visible ones, nothing else.
// No IP address is stored; it is only held in memory for a minute to slow down floods.

import {
  LINK_PATTERN,
  NAME_MAX,
  QUESTION_MAX,
  QUESTION_MIN,
  QUESTIONS_EVENT,
  type BoardQuestion,
  type PostError,
} from "@/lib/questions";

const URL_BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_ANON_KEY;

function supabaseHeaders(extra: Record<string, string> = {}) {
  return { apikey: KEY!, Authorization: `Bearer ${KEY}`, ...extra };
}

function fail(error: PostError, status: number) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

// Up to 4 posts per visitor per minute, per server instance.
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const list = (recent.get(ip) || []).filter((t) => now - t < 60_000);
  list.push(now);
  recent.set(ip, list);
  if (recent.size > 5000) recent.clear();
  return list.length > 4;
}

export async function GET() {
  if (!URL_BASE || !KEY) return fail("unavailable", 503);
  const q = new URLSearchParams({
    select: "id,created_at,name,question",
    event: `eq.${QUESTIONS_EVENT}`,
    order: "created_at.desc",
    limit: "300",
  });
  try {
    const res = await fetch(`${URL_BASE}/rest/v1/class_questions?${q}`, { headers: supabaseHeaders(), cache: "no-store" });
    if (!res.ok) return fail("failed", 502);
    const questions = (await res.json()) as BoardQuestion[];
    return Response.json({ questions }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail("failed", 502);
  }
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

  const question = typeof body.question === "string" ? body.question.replace(/\s+/g, " ").trim() : "";
  const anonymous = body.anonymous === true;
  const rawName = typeof body.name === "string" ? body.name.replace(/\s+/g, " ").trim() : "";
  const name = anonymous || rawName === "" ? null : rawName;
  const lang = body.lang === "en" ? "en" : "es";

  if (question.length < QUESTION_MIN || question.length > QUESTION_MAX) return fail("invalid", 400);
  if (name && name.length > NAME_MAX) return fail("invalid", 400);
  if (LINK_PATTERN.test(question) || (name && LINK_PATTERN.test(name))) return fail("links", 400);

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return fail("busy", 429);

  try {
    const res = await fetch(`${URL_BASE}/rest/v1/class_questions`, {
      method: "POST",
      headers: supabaseHeaders({ "Content-Type": "application/json", Prefer: "return=minimal" }),
      body: JSON.stringify({ event: QUESTIONS_EVENT, name, question, lang }),
      cache: "no-store",
    });
    if (res.ok) return Response.json({ ok: true }, { status: 201 });
    const err = (await res.json().catch(() => ({}))) as { code?: string };
    if (err.code === "23505") return fail("duplicate", 409);
    if (err.code === "P0001") return fail("busy", 429);
    if (err.code === "23514") return fail("invalid", 400);
    return fail("failed", 502);
  } catch {
    return fail("failed", 502);
  }
}
