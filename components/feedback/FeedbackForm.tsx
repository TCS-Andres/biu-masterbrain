"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { fmt } from "@/lib/format";
import {
  BUILT_OPTIONS,
  FEEDBACK_NAME_MAX,
  LONG_MAX,
  QUOTE_OPTIONS,
  RATINGS,
  ROLE_MAX,
  TESTIMONIAL_MAX,
  rememberSent,
  type Built,
  type FeedbackError,
  type Quote,
  type Rating,
} from "@/lib/feedback";

const inputBase =
  "mt-2 w-full rounded-xl border border-muted bg-white px-3.5 py-3 text-base text-navy placeholder:text-ink/80 transition focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/30";

// A radio styled as a pill. The input stays in the page so keyboards and screen readers use it as usual.
const pill =
  "flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border px-4 py-2 text-center font-semibold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue/40";
const pillOff = " border-muted bg-white text-navy hover:border-blue";
const pillOn = " border-navy bg-navy text-white";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "error"; error: FeedbackError };

/** The private feedback form. Nothing here is shown on the page; it goes to Andres only. */
export default function FeedbackForm() {
  const { t, lang } = useI18n();
  const f = t.feedback;

  const [rating, setRating] = useState<Rating | null>(null);
  const [built, setBuilt] = useState<Built | null>(null);
  const [useful, setUseful] = useState("");
  const [improve, setImprove] = useState("");
  const [testimonial, setTestimonial] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [quote, setQuote] = useState<Quote>("no");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const touch = () => status.kind === "error" && setStatus({ kind: "idle" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) {
      setStatus({ kind: "error", error: "rating" });
      document.getElementById("fb-rating-1")?.focus();
      return;
    }
    if (quote === "name" && !name.trim()) {
      setStatus({ kind: "error", error: "name" });
      document.getElementById("fb-name")?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, built, useful, improve, testimonial, name, role, quote, lang, website }),
      });
      if (res.ok) {
        rememberSent({ testimonial: testimonial.trim() });
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: FeedbackError };
      setStatus({ kind: "error", error: data.error || "failed" });
    } catch {
      setStatus({ kind: "error", error: "failed" });
    }
  }

  const sending = status.kind === "sending";

  return (
    <form onSubmit={submit} noValidate className="mt-8 rounded-2xl border border-mist bg-white p-5 sm:p-7">
      <fieldset>
        <legend className="font-semibold text-navy">
          {f.ratingLabel} <span className="font-normal text-ink">{f.required}</span>
        </legend>
        <div className="mt-3 grid grid-cols-5 gap-2 sm:max-w-md">
          {RATINGS.map((n) => (
            <label key={n} className={pill + (rating === n ? pillOn : pillOff) + " text-lg tabular-nums"}>
              <input
                id={`fb-rating-${n}`}
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => {
                  setRating(n);
                  touch();
                }}
                className="sr-only"
              />
              {n}
              <span className="sr-only">{fmt(f.ratingOf, { n, label: f.ratingLabels[n - 1] })}</span>
            </label>
          ))}
        </div>
        <div aria-hidden className="mt-1.5 flex justify-between text-sm text-ink sm:max-w-md">
          <span>{f.ratingLabels[0]}</span>
          <span>{f.ratingLabels[4]}</span>
        </div>
      </fieldset>

      <fieldset className="mt-8">
        <legend className="font-semibold text-navy">{f.builtLabel}</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {BUILT_OPTIONS.map((b) => (
            <label key={b} className={pill + (built === b ? pillOn : pillOff)}>
              <input
                type="radio"
                name="built"
                value={b}
                checked={built === b}
                onChange={() => setBuilt(b)}
                className="sr-only"
              />
              {f.built[b]}
            </label>
          ))}
        </div>
      </fieldset>

      <TextArea id="fb-useful" label={f.usefulLabel} placeholder={f.usefulPlaceholder} value={useful} max={LONG_MAX} onChange={setUseful} />
      <TextArea id="fb-improve" label={f.improveLabel} placeholder={f.improvePlaceholder} value={improve} max={LONG_MAX} onChange={setImprove} />
      <TextArea
        id="fb-testimonial"
        label={f.testimonialLabel}
        hint={f.testimonialHint}
        placeholder={f.testimonialPlaceholder}
        value={testimonial}
        max={TESTIMONIAL_MAX}
        onChange={setTestimonial}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fb-name" className="block font-semibold text-navy">
            {f.nameLabel}
          </label>
          <input
            id="fb-name"
            type="text"
            autoComplete="name"
            maxLength={FEEDBACK_NAME_MAX}
            value={name}
            placeholder={f.namePlaceholder}
            onChange={(e) => {
              setName(e.target.value);
              touch();
            }}
            className={inputBase}
          />
        </div>
        <div>
          <label htmlFor="fb-role" className="block font-semibold text-navy">
            {f.roleLabel}
          </label>
          <input
            id="fb-role"
            type="text"
            autoComplete="organization-title"
            maxLength={ROLE_MAX}
            value={role}
            placeholder={f.rolePlaceholder}
            onChange={(e) => setRole(e.target.value)}
            className={inputBase}
          />
        </div>
      </div>

      <fieldset className="mt-8" aria-describedby="fb-quote-hint">
        <legend className="font-semibold text-navy">{f.quoteLabel}</legend>
        <p id="fb-quote-hint" className="mt-1 text-[15px] leading-relaxed text-ink">
          {f.quoteHint}
        </p>
        <div className="mt-3 grid gap-2">
          {QUOTE_OPTIONS.map((q) => (
            <label
              key={q}
              className={
                "flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-navy transition " +
                (quote === q ? "border-navy bg-mist/60" : "border-mist hover:border-blue")
              }
            >
              <input
                type="radio"
                name="quote"
                value={q}
                checked={quote === q}
                onChange={() => {
                  setQuote(q);
                  touch();
                }}
                className="h-5 w-5 shrink-0 accent-blue"
              />
              {f.quote[q]}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Hidden from people; bots that fill it are ignored. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-ink">{f.privacy}</p>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-orange px-6 py-3 font-bold text-navy transition hover:bg-yellow disabled:opacity-60"
        >
          {sending ? f.sending : f.submit}
        </button>
        <p role="status" aria-live="polite" className="text-[15px] font-semibold">
          {status.kind === "error" && <span className="text-[#B4232A]">{f.errors[status.error]}</span>}
        </p>
      </div>
    </form>
  );
}

function TextArea({
  id,
  label,
  hint,
  placeholder,
  value,
  max,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  placeholder: string;
  value: string;
  max: number;
  onChange: (v: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="mt-6">
      <label htmlFor={id} className="block font-semibold text-navy">
        {label}
      </label>
      {hint && (
        <p id={id + "-hint"} className="mt-1 text-[15px] leading-relaxed text-ink">
          {hint}
        </p>
      )}
      <textarea
        id={id}
        rows={3}
        maxLength={max}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={(hint ? id + "-hint " : "") + id + "-count"}
        className={inputBase + " min-h-[96px] resize-y leading-relaxed"}
      />
      <p id={id + "-count"} className="mt-1 text-right text-sm tabular-nums text-ink">
        {fmt(t.feedback.count, { n: value.length, max })}
      </p>
    </div>
  );
}
