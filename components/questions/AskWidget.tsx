"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import QuestionForm from "./QuestionForm";

/**
 * A small "Ask a question" button pinned to the bottom right. It opens a compact
 * form so people can post without leaving their place on the page, with a link
 * down to the full board. It steps aside while the board section is on screen.
 */
export default function AskWidget() {
  const { t } = useI18n();
  const q = t.questions;
  const [open, setOpen] = useState(false);
  const [boardInView, setBoardInView] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const board = document.getElementById("preguntas");
    if (!board || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setBoardInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(board);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  const showButton = !open && !boardInView;

  return (
    <div className="no-print">
      {open && (
        <div
          id="ask-widget-panel"
          role="dialog"
          aria-labelledby="ask-widget-title"
          className="fixed inset-x-3 bottom-3 z-30 max-h-[calc(100dvh-var(--header-h)-1.5rem)] overflow-y-auto rounded-2xl border border-mist bg-white p-5 shadow-[0_18px_50px_rgba(28,25,42,0.28)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[380px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="ask-widget-title" className="text-xl font-bold text-navy">
                {q.widgetTitle}
              </h2>
              <p className="mt-1 text-sm leading-snug text-ink">{q.widgetIntro}</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label={q.widgetClose}
              className="-mr-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-navy transition hover:bg-mist"
            >
              <svg aria-hidden width="16" height="16" viewBox="0 0 16 16">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="mt-4">
            <QuestionForm idPrefix="qw" compact autoFocus />
          </div>

          <a
            href="#preguntas"
            onClick={() => setOpen(false)}
            className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-blue underline-offset-4 hover:underline"
          >
            {q.widgetSeeBoard}
            <svg aria-hidden width="12" height="12" viewBox="0 0 12 12">
              <path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="ask-widget-panel"
        tabIndex={showButton ? 0 : -1}
        aria-hidden={!showButton}
        className={
          "fixed bottom-4 right-4 z-30 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-orange px-5 py-3 font-bold text-navy shadow-[0_10px_30px_rgba(28,25,42,0.30)] transition duration-200 hover:bg-yellow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue sm:bottom-6 sm:right-6 motion-reduce:transition-none " +
          (showButton ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0")
        }
      >
        <svg aria-hidden width="20" height="20" viewBox="0 0 20 20">
          <path
            d="M4 3.5h12a1.5 1.5 0 011.5 1.5v8a1.5 1.5 0 01-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 012.5 13V5A1.5 1.5 0 014 3.5z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M8.3 7.4a1.8 1.8 0 113 1.3c-.6.5-1.3.8-1.3 1.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="10" cy="12.2" r="0.9" fill="currentColor" />
        </svg>
        {q.widgetButton}
      </button>
    </div>
  );
}
