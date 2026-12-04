"use client";

import { useI18n } from "@/lib/i18n";
import { useAnswers } from "@/lib/answers";
import { modulesFor } from "@/lib/builder";
import Module from "./Module";

/** The Full version: the profile's own module first, then one collapsible module per topic. */
export default function DeepDive() {
  const { t } = useI18n();
  const { settings } = useAnswers();
  const b = t.builder;
  return (
    <div role="group" aria-labelledby="deep-title" className="space-y-5">
      <div className="rounded-3xl bg-mist/70 p-5 sm:p-8">
        <h3 id="deep-title" tabIndex={-1} className="text-2xl font-bold text-navy focus:outline-none">
          {b.deepTitle}
        </h3>
        <p className="mt-2 max-w-prose leading-relaxed text-ink">{b.deepIntro}</p>
        {!settings.profile && (
          <p className="mt-3 max-w-prose text-[15px] font-medium text-navy">
            <a href="#profile-picker" className="underline underline-offset-4 hover:text-blue">
              {b.deepNoProfile}
            </a>
          </p>
        )}
      </div>
      {modulesFor(settings.profile).map((m, i) => (
        <Module key={m.key} def={m} n={i + 1} />
      ))}
    </div>
  );
}
