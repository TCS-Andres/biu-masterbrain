"use client";

import { EXAMPLE_PDFS } from "@/config/site";
import { useI18n } from "@/lib/i18n";
import { useAnswers } from "@/lib/answers";
import type { Level } from "@/lib/builder";
import ChoiceCards from "./ChoiceCards";

/** Essential (the class exercise) or Full (the deeper version), plus the made-up examples. */
export default function LevelPicker() {
  const { t } = useI18n();
  const { settings, setSettings } = useAnswers();
  const b = t.builder;
  const examples = [
    { href: EXAMPLE_PDFS.student, label: b.exampleStudent },
    { href: EXAMPLE_PDFS.business, label: b.exampleBusiness },
  ];
  return (
    <div className="mt-8">
      <ChoiceCards<Level>
        name="level"
        legend={b.levelLegend}
        value={settings.level}
        onChange={(level) => setSettings({ level })}
        options={[
          { value: "core", title: b.levelCoreTitle, meta: b.levelCoreTime, body: b.levelCoreBody },
          { value: "full", title: b.levelFullTitle, meta: b.levelFullTime, body: b.levelFullBody },
        ]}
      />
      <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-ink">
        <span>{b.examplesLabel}</span>
        {examples.map((e) => (
          <a
            key={e.href}
            href={e.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[32px] items-center font-bold text-blue underline underline-offset-4 hover:text-navy"
          >
            {e.label} (PDF)
            <span className="sr-only"> {t.a11y.newTab}</span>
          </a>
        ))}
      </p>
    </div>
  );
}
