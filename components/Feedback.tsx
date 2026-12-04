"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n";
import { feedbackSnapshot, forgetSent, parseSent, subscribeFeedback } from "@/lib/feedback";
import Section from "./Section";
import FeedbackForm from "./feedback/FeedbackForm";
import LinkedInStep from "./feedback/LinkedInStep";

/** Private feedback after the class, then an optional LinkedIn recommendation or post. */
export default function Feedback() {
  const { t } = useI18n();
  const f = t.feedback;

  const raw = useSyncExternalStore(subscribeFeedback, feedbackSnapshot, () => "");
  const sent = useMemo(() => parseSent(raw), [raw]);

  // Move focus to the thank-you heading only right after sending, not when the page loads.
  const [justSent, setJustSent] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (sent && justSent) heading.current?.focus();
  }, [sent, justSent]);

  return (
    <Section id="opinion" title={f.title}>
      <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink">{f.body}</p>

      {sent ? (
        <>
          <div className="mt-8 rounded-2xl bg-navy p-5 text-white sm:p-7">
            <h3 ref={heading} tabIndex={-1} className="text-2xl font-bold focus:outline-none">
              {f.thanksTitle}
            </h3>
            <p className="mt-2 max-w-prose leading-relaxed text-white/85">{f.thanksBody}</p>
            <button
              type="button"
              onClick={() => {
                setJustSent(false);
                forgetSent();
              }}
              className="mt-4 text-[15px] font-semibold text-orange underline decoration-orange/50 underline-offset-4 hover:decoration-orange"
            >
              {f.again}
            </button>
          </div>
          <LinkedInStep key={sent.testimonial} testimonial={sent.testimonial} />
        </>
      ) : (
        <div onSubmitCapture={() => setJustSent(true)}>
          <FeedbackForm />
        </div>
      )}
    </Section>
  );
}
