"use client";

import { useI18n } from "@/lib/i18n";
import { useAnswers } from "@/lib/answers";
import { modulesForPath, type Path } from "@/lib/builder";
import ChoiceCards from "./ChoiceCards";
import Module from "./Module";

/** The Full version: who it is for, then one collapsible module per topic. */
export default function DeepDive() {
  const { t } = useI18n();
  const { settings, setSettings } = useAnswers();
  const b = t.builder;
  return (
    <div role="group" aria-labelledby="deep-title" className="space-y-5">
      <div className="rounded-3xl bg-mist/70 p-5 sm:p-8">
        <h3 id="deep-title" tabIndex={-1} className="text-2xl font-bold text-navy focus:outline-none">
          {b.deepTitle}
        </h3>
        <p className="mt-2 max-w-prose leading-relaxed text-ink">{b.deepIntro}</p>
        <div className="mt-6">
          <ChoiceCards<Path>
            name="path"
            legend={b.pathLegend}
            value={settings.path}
            onChange={(path) => setSettings({ path })}
            options={[
              { value: "personal", title: b.pathPersonal, body: b.pathPersonalBody },
              { value: "business", title: b.pathBusiness, body: b.pathBusinessBody },
            ]}
          />
        </div>
      </div>
      {modulesForPath(settings.path).map((m, i) => (
        <Module key={m.key} def={m} n={i + 1} />
      ))}
    </div>
  );
}
