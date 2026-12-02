"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { fmt } from "@/lib/format";
import {
  LINK_PATTERN,
  NAME_MAX,
  QUESTION_MAX,
  QUESTION_MIN,
  QUESTION_POSTED_EVENT,
  type PostError,
} from "@/lib/questions";

const inputBase =
  "mt-2 w-full rounded-xl border border-muted bg-white px-3.5 py-3 text-base text-navy placeholder:text-ink/80 transition focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/30 disabled:bg-mist disabled:text-ink";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; error: PostError };

/**
 * The question form, used by the board section and the floating widget.
 * After a post it fires QUESTION_POSTED_EVENT so the board refreshes right away.
 */
export default function QuestionForm({
  idPrefix,
  compact = false,
  autoFocus = false,
}: {
  idPrefix: string;
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const { t, lang } = useI18n();
  const q = t.questions;

  const [question, setQuestion] = useState("");
  const [name, setName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const ids = { text: `${idPrefix}-text`, count: `${idPrefix}-count`, name: `${idPrefix}-name`, privacy: `${idPrefix}-privacy` };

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
        window.dispatchEvent(new Event(QUESTION_POSTED_EVENT));
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: PostError };
      setStatus({ kind: "error", error: data.error || "failed" });
    } catch {
      setStatus({ kind: "error", error: "failed" });
    }
  }

  const sending = status.kind === "sending";

  return (
    <form onSubmit={submit} noValidate className={compact ? "" : "mt-8 rounded-2xl border border-mist bg-white p-5 sm:p-6"}>
      <label htmlFor={ids.text} className="block font-semibold text-navy">
        {q.questionLabel}
      </label>
      <textarea
        id={ids.text}
        name="question"
        rows={3}
        maxLength={QUESTION_MAX}
        required
        autoFocus={autoFocus}
        value={question}
        placeholder={q.questionPlaceholder}
        onChange={(e) => {
          setQuestion(e.target.value);
          if (status.kind !== "sending") setStatus({ kind: "idle" });
        }}
        aria-describedby={`${ids.count} ${ids.privacy}`}
        className={inputBase + (compact ? " min-h-[84px]" : " min-h-[96px]") + " resize-y leading-relaxed"}
      />
      <p id={ids.count} className="mt-1.5 text-right text-sm tabular-nums text-ink">
        {fmt(q.count, { n: question.length, max: QUESTION_MAX })}
      </p>

      <div className={"mt-2 grid gap-3 " + (compact ? "" : "sm:mt-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-4")}>
        <div>
          <label htmlFor={ids.name} className="block font-semibold text-navy">
            {q.nameLabel}
          </label>
          <input
            id={ids.name}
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

      <p id={ids.privacy} className={"mt-4 leading-relaxed text-ink " + (compact ? "text-[13px]" : "text-sm")}>
        {q.privacy}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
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
  );
}
