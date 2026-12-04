"use client";

import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useAnswers } from "@/lib/answers";
import { EXISTING_MAX_CHARS, wordCount } from "@/lib/builder";
import { ACCEPT, type ExtractError, extractText } from "@/lib/extract";
import { fmt } from "@/lib/format";

const ERRORS: ExtractError[] = ["type", "size", "empty", "read"];

/**
 * Step 3: someone who already has a Master Brain uploads or pastes it, and the prompt asks AI
 * to update that document. The file is read in the browser and never sent anywhere.
 */
export default function ExistingBrain() {
  const { t, lang } = useI18n();
  const { existing, setExisting } = useAnswers();
  const x = t.existing;
  const [pasting, setPasting] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<ExtractError | null>(null);
  const [trimmed, setTrimmed] = useState(false);
  const [live, setLive] = useState("");
  const textRef = useRef<HTMLTextAreaElement>(null);

  const words = existing ? wordCount(existing.text).toLocaleString(lang === "es" ? "es-US" : "en-US") : "0";
  const status = existing
    ? existing.name
      ? fmt(x.loaded, { name: existing.name, words })
      : fmt(x.loadedPasted, { words })
    : "";
  const errorText = error
    ? { type: x.errType, size: x.errSize, empty: x.errEmpty, read: x.errRead }[error]
    : "";
  const showText = Boolean(existing) || pasting;

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Clear the input so picking the same file again still works.
    e.target.value = "";
    if (!file) return;
    setError(null);
    setTrimmed(false);
    setReading(true);
    setLive(x.reading);
    try {
      const result = await extractText(file);
      setExisting({ name: file.name, text: result.text });
      setTrimmed(result.trimmed);
      setPasting(false);
      setLive(fmt(x.loaded, { name: file.name, words: wordCount(result.text) }));
    } catch (err) {
      const code = (err as { code?: unknown })?.code;
      const known = ERRORS.find((c) => c === code) ?? "read";
      setError(known);
      setLive({ type: x.errType, size: x.errSize, empty: x.errEmpty, read: x.errRead }[known]);
    } finally {
      setReading(false);
    }
  }

  function onPaste() {
    setError(null);
    setPasting(true);
    setTimeout(() => textRef.current?.focus(), 30);
  }

  function onRemove() {
    setExisting(null);
    setPasting(false);
    setTrimmed(false);
    setError(null);
    setLive(x.removed);
  }

  function onText(value: string) {
    const text = value.slice(0, EXISTING_MAX_CHARS);
    setTrimmed(value.length > EXISTING_MAX_CHARS);
    setExisting(text.trim() ? { name: existing?.name ?? "", text } : null);
  }

  return (
    <div id="existing-brain" role="group" aria-labelledby="existing-title" data-anchor className="mt-8">
      <p id="existing-title" className="flex flex-wrap items-center gap-2 text-sm font-bold text-navy">
        {x.legend}
        <span className="rounded-full bg-mist px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink">
          {t.builder.optional}
        </span>
      </p>
      <p className="mt-1 max-w-prose text-[15px] text-ink">{x.body}</p>

      <div className="mt-3 rounded-2xl border-2 border-dashed border-muted bg-white p-4 sm:p-5">
        {!existing && (
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <label
              className={
                "relative inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-navy px-5 font-bold text-navy transition focus-within:ring-2 focus-within:ring-blue focus-within:ring-offset-2 hover:bg-navy hover:text-white " +
                (reading ? "pointer-events-none opacity-60" : "")
              }
            >
              <svg aria-hidden width="16" height="16" viewBox="0 0 16 16">
                <path d="M8 11V3M4.5 6.2L8 2.7l3.5 3.5M2.5 13.5h11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {reading ? x.reading : x.upload}
              <input
                type="file"
                accept={ACCEPT}
                onChange={onFile}
                disabled={reading}
                aria-describedby="existing-types"
                className="sr-only"
              />
            </label>
            {!pasting && (
              <button
                type="button"
                onClick={onPaste}
                disabled={reading}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl px-4 font-medium text-navy underline underline-offset-4 transition hover:text-blue disabled:opacity-50"
              >
                {x.paste}
              </button>
            )}
          </div>
        )}
        {!existing && (
          <p id="existing-types" className="mt-2 text-sm text-ink">
            {x.types}
          </p>
        )}

        {existing && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex min-w-0 items-start gap-2 text-[15px] font-medium text-navy">
              <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" className="mt-1 shrink-0 text-blue">
                <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="min-w-0 break-words">{status}</span>
            </p>
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-muted px-4 text-sm font-bold text-navy transition hover:border-navy"
            >
              {x.remove}
            </button>
          </div>
        )}

        {showText && (
          <div className="mt-4">
            <label htmlFor="existing-text" className="font-medium text-navy">
              {x.pasteLabel}
            </label>
            <textarea
              id="existing-text"
              ref={textRef}
              rows={8}
              value={existing?.text ?? ""}
              onChange={(e) => onText(e.target.value)}
              className="mt-2.5 min-h-[160px] w-full resize-y rounded-xl border border-muted bg-white px-3.5 py-3 text-[15px] leading-relaxed text-navy transition focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/30"
            />
          </div>
        )}

        {trimmed && <p className="mt-3 text-sm font-medium text-navy">{fmt(x.trimmed, { n: EXISTING_MAX_CHARS.toLocaleString(lang === "es" ? "es-US" : "en-US") })}</p>}
        {errorText && (
          <p role="alert" className="mt-3 rounded-xl border border-orange bg-orange/10 px-4 py-3 text-sm text-navy">
            {errorText}
          </p>
        )}

        <p className="mt-3 flex items-start gap-2 text-sm text-ink">
          <svg aria-hidden width="14" height="14" viewBox="0 0 20 20" className="mt-0.5 shrink-0 text-navy">
            <path d="M10 2l6 2.5v4.7c0 4-2.6 7-6 8.3-3.4-1.3-6-4.3-6-8.3V4.5L10 2z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          {x.privacy}
        </p>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {live}
      </span>
    </div>
  );
}
