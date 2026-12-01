"use client";

import { useI18n } from "@/lib/i18n";
import { useAnswers } from "@/lib/answers";
import { countAnswered, modulesForPath } from "@/lib/builder";
import { fmt } from "@/lib/format";

/** Shown after Round 4 in the Essential version. */
export default function DeepInvite() {
  const { t } = useI18n();
  const { answers, settings, setSettings } = useAnswers();
  const b = t.builder;
  const { done } = countAnswered(answers, modulesForPath(settings.path).flatMap((m) => m.fields));

  function onSwitch() {
    setSettings({ level: "full" });
    // The button is gone after this, so move focus to the section that replaced it.
    setTimeout(() => document.getElementById("deep-title")?.focus(), 60);
  }

  return (
    <div className="rounded-3xl border-2 border-dashed border-muted bg-white p-5 sm:p-8">
      <h3 className="text-xl font-bold text-navy">{b.inviteTitle}</h3>
      <p className="mt-2 max-w-prose leading-relaxed text-ink">{b.inviteBody}</p>
      {done > 0 && <p className="mt-3 max-w-prose text-[15px] font-medium text-navy">{fmt(b.inviteSaved, { n: done })}</p>}
      <button
        type="button"
        onClick={onSwitch}
        className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-navy px-5 text-center font-bold text-navy transition hover:bg-navy hover:text-white"
      >
        {b.inviteCta}
      </button>
    </div>
  );
}
