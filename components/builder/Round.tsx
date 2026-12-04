"use client";

import { useI18n } from "@/lib/i18n";
import { useAnswers } from "@/lib/answers";
import { countRequired, type FieldDef } from "@/lib/builder";
import { fmt } from "@/lib/format";
import Field from "./Field";
import StuckTip from "./StuckTip";

/** One numbered round: the profile's own round or one of the four from class. */
export default function Round({
  n,
  title,
  stuck,
  fields,
  note,
}: {
  n: number;
  title: string;
  stuck: string;
  fields: FieldDef[];
  /** A privacy reminder shown above the questions, when the round has one. */
  note?: string;
}) {
  const { t } = useI18n();
  const { answers } = useAnswers();
  const b = t.builder;
  const { done, total } = countRequired(answers, fields);
  const complete = done === total;
  const headingId = "round-" + n + "-title";

  return (
    <div role="group" aria-labelledby={headingId} className="rounded-3xl border border-mist bg-white p-5 shadow-[0_1px_0_rgba(28,25,42,0.04)] sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-mist pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">{fmt(b.roundLabel, { n })}</p>
          <h3 id={headingId} className="mt-1 text-2xl font-bold text-navy">
            {title}
          </h3>
        </div>
        <span
          className={
            "mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tabular-nums " +
            (complete ? "bg-yellow text-navy" : "bg-mist text-ink")
          }
        >
          {complete && (
            <svg aria-hidden width="12" height="12" viewBox="0 0 16 16">
              <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {fmt(b.roundProgress, { done, total })}
        </span>
      </div>

      {note && <p className="mt-6 rounded-2xl bg-mist px-4 py-3 text-[15px] leading-relaxed text-navy">{note}</p>}

      <div className="mt-6 space-y-7">
        {fields.map((f) => (
          <Field key={f.id} def={f} />
        ))}
      </div>

      <StuckTip text={stuck} />
    </div>
  );
}
