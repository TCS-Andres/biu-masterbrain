"use client";

import { useI18n } from "@/lib/i18n";
import { EXTRA_FIELD } from "@/lib/builder";
import Field from "./Field";

/** "Anything else?", for every profile, in both versions. */
export default function Extra() {
  const { t } = useI18n();
  return (
    <div
      role="group"
      aria-labelledby="extra-title"
      className="rounded-3xl border border-mist bg-white p-5 shadow-[0_1px_0_rgba(28,25,42,0.04)] sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 id="extra-title" className="text-2xl font-bold text-navy">
          {t.extra.title}
        </h3>
        <span className="mt-1 rounded-full bg-mist px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
          {t.builder.optional}
        </span>
      </div>
      <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-ink">{t.extra.body}</p>
      <div className="mt-6">
        <Field def={EXTRA_FIELD} hideOptional />
      </div>
    </div>
  );
}
