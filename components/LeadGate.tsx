"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n";
import { EMAIL_MAX, EMAIL_PATTERN, LEAD_NAME_MAX, entrySnapshot, markEntered, subscribeEntry } from "@/lib/lead";
import LangToggle from "./LangToggle";

const inputBase =
  "mt-2 w-full rounded-xl border border-muted bg-white px-3.5 py-3 text-base text-navy placeholder:text-ink/80 transition focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/30";

/**
 * The entry wall: name and email to get into the page. Lead capture, not a paywall.
 * It never locks anyone out: if saving fails or times out, the visitor gets in anyway.
 * The server renders it for everyone; browsers that already got in hide it on load.
 */
export default function LeadGate() {
  const { t, lang } = useI18n();
  const g = t.gate;
  const entered = useSyncExternalStore(subscribeEntry, entrySnapshot, () => false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<"" | "name" | "email">("");
  const [sending, setSending] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // While the wall is up, the page behind it can't be reached by keyboard or screen reader.
  useEffect(() => {
    if (entered) return;
    const root = rootRef.current;
    const others = Array.from(document.body.children).filter((el) => root && !el.contains(root)) as HTMLElement[];
    others.forEach((el) => el.setAttribute("inert", ""));
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      others.forEach((el) => el.removeAttribute("inert"));
      document.body.style.overflow = overflow;
    };
  }, [entered]);

  if (entered) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.replace(/\s+/g, " ").trim();
    const cleanEmail = email.trim();
    if (!cleanName) return setError("name");
    if (!EMAIL_PATTERN.test(cleanEmail)) return setError("email");
    setError("");
    setSending(true);
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 6000);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, email: cleanEmail, marketing, lang, website }),
        signal: ctrl.signal,
      });
    } catch {
      // Network trouble or timeout: let them in anyway.
    } finally {
      window.clearTimeout(timer);
      markEntered();
    }
  }

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      className="no-print fixed inset-0 z-50 overflow-y-auto bg-navy/95 backdrop-blur-sm"
    >
      <div className="flex min-h-full items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
          <div className="on-dark flex items-center justify-between gap-3 bg-navy px-6 py-4 text-white">
            <Image
              src="/brand/tcs-logo-white-text-trim.png"
              alt="The Creative Strategist"
              width={900}
              height={295}
              sizes="96px"
              className="h-[28px] w-auto"
            />
            <LangToggle />
          </div>

          <form onSubmit={submit} noValidate className="p-6 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange">{g.kicker}</p>
            <h2 id="gate-title" className="mt-2 text-2xl font-bold leading-tight text-navy sm:text-[1.7rem]">
              {g.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink">{g.body}</p>

            <label htmlFor="gate-name" className="mt-6 block font-semibold text-navy">
              {g.nameLabel}
            </label>
            <input
              id="gate-name"
              name="name"
              type="text"
              autoComplete="name"
              autoFocus
              required
              maxLength={LEAD_NAME_MAX}
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={error === "name"}
              aria-describedby={error === "name" ? "gate-error" : undefined}
              className={inputBase}
            />

            <label htmlFor="gate-email" className="mt-4 block font-semibold text-navy">
              {g.emailLabel}
            </label>
            <input
              id="gate-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              maxLength={EMAIL_MAX}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={error === "email"}
              aria-describedby={error === "email" ? "gate-error gate-notice" : "gate-notice"}
              className={inputBase}
            />

            <p id="gate-notice" className="mt-4 text-[13px] leading-relaxed text-ink">
              {g.notice}
            </p>

            <label className="mt-3 flex cursor-pointer items-start gap-3 text-[14px] leading-snug text-navy">
              <input
                type="checkbox"
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-blue"
              />
              {g.optIn}
            </label>

            {/* Hidden from people; bots that fill it are ignored. */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </label>
            </div>

            <p id="gate-error" role="alert" className="mt-4 min-h-[1.25rem] text-[15px] font-semibold text-[#B4232A]">
              {error === "name" && g.errorName}
              {error === "email" && g.errorEmail}
            </p>

            <button
              type="submit"
              disabled={sending}
              className="mt-2 inline-flex min-h-[52px] w-full items-center justify-center rounded-xl bg-orange px-6 py-3 text-lg font-bold text-navy transition hover:bg-yellow disabled:opacity-60"
            >
              {sending ? g.sending : g.submit}
            </button>

            <p className="mt-4 text-[12.5px] leading-relaxed text-ink">{g.privacy}</p>
          </form>
        </div>
      </div>
    </div>
  );
}
