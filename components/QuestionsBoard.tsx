"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { fmt } from "@/lib/format";
import {
  LINK_PATTERN,
  NAME_MAX,
  QUESTION_MAX,
  QUESTION_MIN,
  QUESTIONS_REFRESH_MS,
  type BoardQuestion,
  type PostError,
} from "@/lib/questions";
import Section from "./Section";

const inputBase =
  "mt-2 w-full rounded-xl border border-muted bg-white px-3.5 py-3 text-base text-navy placeholder:text-ink/80 transition focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/30 disabled:bg-mist disabled:text-ink";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; error: PostError };

/** Public questions board: post a question with a name or anonymously, see everyone's. */
export default function QuestionsBoard() {
  const { t, lang } = useI18n();
  const q = t.questions;

  const [question, setQuestion] = useState("");
  const [name, setName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const [items, setItems] = useState<BoardQuestion[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const res = await fetch("/api/questions", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { questions: BoardQuestion[] };
      setItems(data.questions);
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    } finally {
      busy.current = false;
    }
  }, []);

  // The board is an outside system: fetch it right away, then every 15 seconds while the tab is visible.
  useEffect(() => {
    const first = window.setTimeout(load, 0);
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, QUESTIONS_REFRESH_MS);
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = question.trim();
    if (text.length < QUESTION_MIN || text.length > QUESTION_MAX) {
      setStatus({ kind: "error", error: "invalid" });
      return;
    }
    if (LINK_PATTERN.test(text) || (!anonymous && LINK_PATTERN.test(name))) {
      setStatus({ kind: "error", error: "links" });
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, name: anonymous ? "" : name, anonymous, lang, website }),
      });
      if (res.ok) {
        setQuestion("");
        setStatus({ kind: "sent" });
        load();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: PostError };
      setStatus({ kind: "error", error: data.error || "failed" });
    } catch {
      setStatus({ kind: "error", error: "failed" });
    }
  }

  const time = (iso: string) =>
    new Intl.DateTimeFormat(lang === "es" ? "es" : "en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(iso));

  const count = items?.length ?? 0;
  const sending = status.kind === "sending";

  return (
    <Section id="preguntas" title={q.title}>
      <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink">{q.body}</p>

      <form onSubmit={submit} noValidate className="mt-8 rounded-2xl border border-mist bg-white p-5 sm:p-6">
        <label htmlFor="q-text" className="block font-semibold text-navy">
          {q.questionLabel}
        </label>
        <textarea
          id="q-text"
          name="question"
          rows={3}
          maxLength={QUESTION_MAX}
          required
          value={question}
          placeholder={q.questionPlaceholder}
          onChange={(e) => {
            setQuestion(e.target.value);
            if (status.kind !== "sending") setStatus({ kind: "idle" });
          }}
          aria-describedby="q-count q-privacy"
          className={inputBase + " min-h-[96px] resize-y leading-relaxed"}
        />
        <p id="q-count" className="mt-1.5 text-right text-sm tabular-nums text-ink">
          {fmt(q.count, { n: question.length, max: QUESTION_MAX })}
        </p>

        <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <label htmlFor="q-name" className="block font-semibold text-navy">
              {q.nameLabel}
            </label>
            <input
              id="q-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={NAME_MAX}
              value={anonymous ? "" : name}
              disabled={anonymous}
              placeholder={anonymous ? q.anonymousName : q.namePlaceholder}
              onChange={(e) => setName(e.target.value)}
              className={inputBase}
            />
          </div>
          <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-mist px-4 py-3 text-navy">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="h-5 w-5 accent-blue"
            />
            {q.anonymousLabel}
          </label>
        </div>

        {/* Hidden from people; bots that fill it are ignored. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>

        <p id="q-privacy" className="mt-4 text-sm leading-relaxed text-ink">
          {q.privacy}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={sending}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-orange px-6 py-3 font-bold text-navy transition hover:bg-yellow disabled:opacity-60"
          >
            {sending ? q.sending : q.submit}
          </button>
          <p role="status" aria-live="polite" className="text-[15px] font-semibold">
            {status.kind === "sent" && <span className="text-blue">{q.sent}</span>}
            {status.kind === "error" && <span className="text-[#B4232A]">{q.errors[status.error]}</span>}
          </p>
        </div>
      </form>

      <div className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="text-2xl font-bold text-navy">{q.boardTitle}</h3>
          <div className="flex items-center gap-3">
            <span className="text-sm tabular-nums text-ink">
              {items === null ? "" : fmt(count === 1 ? q.oneQuestion : q.manyQuestions, { n: count })}
            </span>
            <button
              type="button"
              onClick={() => load()}
              className="min-h-[40px] rounded-lg border border-mist px-3 py-1.5 text-sm font-semibold text-navy transition hover:border-blue"
            >
              {q.refresh}
            </button>
          </div>
        </div>
        <p className="mt-1 text-sm text-ink">{q.boardNote}</p>

        {loadFailed && <p className="mt-4 text-[15px] text-ink">{q.loadFailed}</p>}
        {items === null && !loadFailed && <p className="mt-4 text-[15px] text-ink">{q.loading}</p>}
        {items !== null && count === 0 && (
          <p className="mt-4 rounded-2xl border border-dashed border-muted p-6 text-center text-[15px] text-ink">{q.empty}</p>
        )}

        {items !== null && count > 0 && (
          <ul className="mt-5 space-y-3">
            {items.map((it) => (
              <li key={it.id} className="rounded-2xl border border-mist bg-white p-5">
                <p className="whitespace-pre-line break-words text-[17px] leading-relaxed text-navy">{it.question}</p>
                <p className="mt-2 text-sm text-ink">
                  <span className="font-semibold text-navy">{it.name || q.anonymousName}</span>
                  <span aria-hidden> · </span>
                  <time dateTime={it.created_at}>{time(it.created_at)}</time>
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}
