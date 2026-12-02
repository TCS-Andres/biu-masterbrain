"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { fmt } from "@/lib/format";
import { QUESTION_POSTED_EVENT, QUESTIONS_REFRESH_MS, type BoardQuestion } from "@/lib/questions";
import Section from "./Section";
import QuestionForm from "./questions/QuestionForm";

/** Public questions board: post a question with a name or anonymously, see everyone's. */
export default function QuestionsBoard() {
  const { t, lang } = useI18n();
  const q = t.questions;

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
    window.addEventListener(QUESTION_POSTED_EVENT, load);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener(QUESTION_POSTED_EVENT, load);
    };
  }, [load]);

  const time = (iso: string) =>
    new Intl.DateTimeFormat(lang === "es" ? "es" : "en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(iso));

  const count = items?.length ?? 0;

  return (
    <Section id="preguntas" title={q.title}>
      <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink">{q.body}</p>

      <QuestionForm idPrefix="q" />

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
