"use client";

import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import { LINKEDIN_POST_URL, LINKEDIN_URL, SITE_URL } from "@/config/site";
import { useI18n } from "@/lib/i18n";
import { fmt } from "@/lib/format";

const box =
  "mt-3 w-full rounded-xl border border-muted bg-white px-3.5 py-3 text-base leading-relaxed text-navy placeholder:text-ink/80 transition focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/30 min-h-[120px] resize-y";
const copyBtn =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-orange px-5 py-3 font-bold text-navy transition hover:bg-yellow";
const linkBtn =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-navy px-5 py-3 text-center font-semibold text-navy transition hover:bg-navy hover:text-white";

/**
 * Shown to everyone after they send feedback, whatever their rating: an optional
 * LinkedIn recommendation or post, with their own words ready to copy and edit.
 */
export default function LinkedInStep({ testimonial }: { testimonial: string }) {
  const { t } = useI18n();
  const l = t.feedback.linkedin;

  const [rec, setRec] = useState(testimonial);
  const [post, setPost] = useState(() =>
    testimonial ? fmt(l.postDraft, { words: testimonial, url: SITE_URL }) : fmt(l.postDraftNoWords, { url: SITE_URL }),
  );

  return (
    <div className="mt-8 rounded-2xl border border-mist bg-white p-5 sm:p-7">
      <h3 className="text-2xl font-bold text-navy">{l.title}</h3>
      <p className="mt-2 max-w-prose leading-relaxed text-ink">{l.body}</p>

      <div className="mt-6 rounded-xl bg-mist/50 p-4 sm:p-5">
        <h4 className="text-lg font-bold text-navy">{l.recTitle}</h4>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 leading-relaxed text-ink marker:font-bold marker:text-navy">
          <li>{l.recStep1}</li>
          <li>{l.recStep2}</li>
          <li>{l.recStep3}</li>
        </ol>
        <label htmlFor="li-rec" className="mt-4 block font-semibold text-navy">
          {l.recLabel}
        </label>
        <textarea id="li-rec" rows={4} value={rec} placeholder={l.recPlaceholder} onChange={(e) => setRec(e.target.value)} className={box} />
        <div className="mt-3 flex flex-wrap items-start gap-3">
          <CopyButton
            getText={() => rec.trim()}
            disabled={!rec.trim()}
            label={l.copy}
            copiedLabel={l.copied}
            announce={l.copiedAnnounce}
            failText={l.copyFail}
            className={copyBtn + " disabled:opacity-50"}
          />
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={linkBtn}>
            {l.openProfile}
            <span className="sr-only"> {t.a11y.newTab}</span>
          </a>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-mist/50 p-4 sm:p-5">
        <h4 className="text-lg font-bold text-navy">{l.postTitle}</h4>
        <p className="mt-2 leading-relaxed text-ink">{l.postBody}</p>
        <label htmlFor="li-post" className="mt-4 block font-semibold text-navy">
          {l.postLabel}
        </label>
        <textarea id="li-post" rows={7} value={post} onChange={(e) => setPost(e.target.value)} className={box} />
        <div className="mt-3 flex flex-wrap items-start gap-3">
          <CopyButton
            getText={() => post.trim()}
            disabled={!post.trim()}
            label={l.copy}
            copiedLabel={l.copied}
            announce={l.copiedAnnounce}
            failText={l.copyFail}
            className={copyBtn + " disabled:opacity-50"}
          />
          <a href={LINKEDIN_POST_URL} target="_blank" rel="noopener noreferrer" className={linkBtn}>
            {l.openPost}
            <span className="sr-only"> {t.a11y.newTab}</span>
          </a>
        </div>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-ink">{l.note}</p>
    </div>
  );
}
