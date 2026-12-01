"use client";

import { useI18n } from "@/lib/i18n";

/** Collapsed hint for when someone does not know what to write. */
export default function StuckTip({ text }: { text: string }) {
  const { t } = useI18n();
  return (
    <details className="stuck mt-8 overflow-hidden rounded-2xl border border-orange/60 bg-orange/[0.07]">
      <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-3.5 font-semibold text-navy">
        <span className="flex items-center gap-2">
          <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" className="text-navy">
            <circle cx="9" cy="9" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M7 7a2 2 0 113 1.7c-.6.4-1 .8-1 1.5M9 12.6v.1" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          {t.builder.stuck}
        </span>
        <span aria-hidden className="plus text-xl leading-none text-navy transition">
          +
        </span>
      </summary>
      <p className="border-t border-orange/40 px-5 py-4 leading-relaxed text-navy">{text}</p>
    </details>
  );
}
