// Entry wall sign ups: name, email, language and the optional marketing opt-in.
// Written to the TCS-HQ Supabase table public.class_leads with the anon key, which
// may only INSERT there (no one can read leads from a browser). Never logged, never
// sent to analytics. The page lets the visitor in whatever this route answers.

import { CONSENT_VERSION, EMAIL_MAX, EMAIL_PATTERN, LEAD_NAME_MAX } from "@/lib/lead";
import { QUESTIONS_EVENT } from "@/lib/questions";

const URL_BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_ANON_KEY;

const json = (body: unknown, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// Up to 10 sign ups per address per minute, per server instance (classrooms can share one).
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const list = (recent.get(ip) || []).filter((t) => now - t < 60_000);
  list.push(now);
  recent.set(ip, list);
  if (recent.size > 5000) recent.clear();
  return list.length > 10;
}

export async function POST(request: Request) {
  if (!URL_BASE || !KEY) return json({ error: "unavailable" }, 503);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid" }, 400);
  }

  // Hidden field people never see. Bots fill it; pretend it worked.
  if (typeof body.website === "string" && body.website.trim() !== "") return json({ ok: true }, 201);

  const name = typeof body.name === "string" ? body.name.replace(/\s+/g, " ").trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const lang = body.lang === "en" ? "en" : "es";
  const marketing = body.marketing === true;

  if (!name || name.length > LEAD_NAME_MAX) return json({ error: "invalid" }, 400);
  if (!email || email.length > EMAIL_MAX || !EMAIL_PATTERN.test(email)) return json({ error: "invalid" }, 400);

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return json({ error: "busy" }, 429);

  try {
    const res = await fetch(`${URL_BASE}/rest/v1/class_leads`, {
      method: "POST",
      headers: {
        apikey: KEY,
        Authorization: `Bearer ${KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        event: QUESTIONS_EVENT,
        name,
        email,
        lang,
        marketing_opt_in: marketing,
        consent_version: CONSENT_VERSION,
      }),
      cache: "no-store",
    });
    if (res.ok) return json({ ok: true }, 201);
    const err = (await res.json().catch(() => ({}))) as { code?: string };
    if (err.code === "23505") return json({ ok: true }, 200); // already signed up
    return json({ error: "failed" }, 502);
  } catch {
    return json({ error: "failed" }, 502);
  }
}
