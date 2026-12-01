"use client";

import { useI18n } from "@/lib/i18n";
import { useAnswers } from "@/lib/answers";
import { countAnswered, type ModuleDef } from "@/lib/builder";
import { fmt } from "@/lib/format";
import Field from "./Field";
import StuckTip from "./StuckTip";

/** One optional topic. Closed by default so the page stays short on a phone. */
export default function Module({ def, n }: { def: ModuleDef; n: number }) {
  const { t } = useI18n();
  const { answers } = useAnswers();
  const b = t.builder;
  const copy = t.modules[def.key];
  const { done, total } = countAnswered(answers, def.fields);
  const complete = done === total;

  return (
    <details className="module overflow-hidden rounded-3xl border border-mist bg-white shadow-[0_1px_0_rgba(28,25,42,0.04)]">
      <summary className="flex min-h-[64px] cursor-pointer items-center gap-3 p-5 sm:px-8 sm:py-6">
        <div className="min-w-0 flex-1">
          <span className="block text-xs font-bold uppercase tracking-[0.14em] text-ink">{fmt(b.moduleLabel, { n })}</span>
          <h4 className="mt-1 text-xl font-bold leading-tight text-navy">{copy.title}</h4>
        </div>
        <span
          className={
            "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-bold tabular-nums " +
            (complete ? "bg-yellow text-navy" : done > 0 ? "bg-blue text-white" : "bg-mist text-ink")
          }
        >
          {fmt(b.moduleProgress, { done, total })}
        </span>
        <span aria-hidden className="plus shrink-0 text-2xl leading-none text-navy transition">
          +
        </span>
      </summary>
      <div className="border-t border-mist p-5 sm:p-8">
        {def.key === "business" && (
          <p className="mb-7 rounded-2xl bg-mist px-4 py-3 text-[15px] leading-relaxed text-navy">{b.businessPrivacy}</p>
        )}
        <div className="space-y-7">
          {def.fields.map((f) => (
            <Field key={f.id} def={f} hideOptional />
          ))}
        </div>
        <StuckTip text={copy.stuck} />
      </div>
    </details>
  );
}
