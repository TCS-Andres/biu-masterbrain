"use client";

import { CALENDLY_URL } from "@/config/site";
import { useI18n } from "@/lib/i18n";
import CalendlyEmbed from "./CalendlyEmbed";
import Section from "./Section";

function Points({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-3">
      {items.map((s) => (
        <li key={s} className="flex items-start gap-3 text-[15px] leading-snug text-navy">
          <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" className="mt-0.5 shrink-0 text-blue">
            <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {s}
        </li>
      ))}
    </ul>
  );
}

/** The paid, professional Master Brain. The call explains the process, it is not a working session. */
export default function Agenda() {
  const { t } = useI18n();
  const a = t.agenda;
  const sections = Object.values(a.sections);
  return (
    <Section id="agenda" title={a.title}>
      <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink">{a.body}</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2" role="group" aria-label={a.compareLabel}>
        <div className="rounded-2xl border border-mist bg-white p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">{a.ownTag}</p>
          <h3 className="mt-1 text-xl font-bold text-navy">{a.ownTitle}</h3>
          <Points items={[a.own1, a.own2, a.own3]} />
        </div>
        <div className="rounded-2xl border-2 border-orange bg-orange/[0.06] p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">{a.proTag}</p>
          <h3 className="mt-1 text-xl font-bold text-navy">{a.proTitle}</h3>
          <Points items={[a.pro1, a.pro2, a.pro3]} />
        </div>
      </div>

      <details className="mt-4 overflow-hidden rounded-2xl border border-mist bg-white">
        <summary className="flex min-h-[56px] cursor-pointer items-center justify-between gap-3 px-5 py-4 font-semibold text-navy sm:px-6">
          {a.sectionsLabel}
          <span aria-hidden className="plus text-xl leading-none text-navy transition">
            +
          </span>
        </summary>
        <ol className="grid gap-x-8 gap-y-2.5 border-t border-mist p-5 sm:grid-cols-2 sm:p-6">
          {sections.map((s, i) => (
            <li key={s} className="flex gap-3 text-[15px] leading-snug text-navy">
              <span aria-hidden className="w-6 shrink-0 text-right font-bold tabular-nums text-ink">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
      </details>

      <div className="on-dark relative mt-6 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 90% at 100% 0%, rgba(242,141,61,0.28), transparent 60%), radial-gradient(50% 80% at 0% 100%, rgba(43,105,216,0.28), transparent 60%)",
          }}
        />
        <div className="relative">
          <h3 className="text-2xl font-bold">{a.callTitle}</h3>
          <p className="mt-3 max-w-prose text-lg leading-relaxed text-white/90">{a.callBody}</p>
          <a
            href={CALENDLY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-orange px-6 py-3 font-bold text-navy transition hover:bg-yellow"
          >
            <span className="text-center">
              {a.cta}
              <span className="sr-only"> {t.a11y.newTab}</span>
              <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" className="ml-2 inline-block align-[-1px]">
                <path d="M5 2h7v7M12 2L4.5 9.5M2 5v7h7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
          </a>
          <CalendlyEmbed />
        </div>
      </div>
    </Section>
  );
}
