"use client";

import { DICTATION_URL } from "@/config/site";
import { useI18n } from "@/lib/i18n";

/** Small tip: dictate the answers instead of typing them. Affiliate link, disclosed right below it. */
export default function DictationNote() {
  const { t } = useI18n();
  const d = t.dictation;
  return (
    <div className="mt-4 flex items-start gap-3 rounded-2xl border border-mist px-4 py-3">
      <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" className="mt-0.5 shrink-0 text-navy">
        <rect x="6.5" y="1.8" width="5" height="8.4" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3.8 8.6a5.2 5.2 0 0010.4 0M9 13.8v2.4M6.4 16.2h5.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <div className="min-w-0 text-[15px] leading-snug text-ink">
        <p>
          <strong className="font-bold text-navy">{d.title}</strong> {d.body}{" "}
          <a
            href={DICTATION_URL}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="inline-block py-1 font-bold text-blue underline underline-offset-4 hover:text-navy"
          >
            {d.cta}
            <span className="sr-only"> {t.a11y.newTab}</span>
          </a>
        </p>
        <p className="mt-1 text-[13px]">{d.disclosure}</p>
      </div>
    </div>
  );
}
