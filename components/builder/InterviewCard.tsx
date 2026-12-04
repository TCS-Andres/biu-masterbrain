"use client";

import { useI18n } from "@/lib/i18n";
import { useAnswers } from "@/lib/answers";
import { buildInterviewPrompt, missingQuestions } from "@/lib/prompt";
import { fmt } from "@/lib/format";
import CopyButton from "../CopyButton";

/** Copies a prompt that has AI ask the missing questions and then write the document. */
export default function InterviewCard() {
  const { t } = useI18n();
  const { answers, settings, existing } = useAnswers();
  const i = t.interview;
  const left = missingQuestions(answers, t, settings).length;
  return (
    <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.06] p-5 sm:p-6">
      <h4 className="font-display text-lg font-bold text-white">{i.title}</h4>
      <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-white/85">{i.body}</p>
      <p className="mt-3 text-sm font-bold text-yellow">{left ? fmt(i.pending, { n: left }) : i.none}</p>
      <div className="mt-4">
        <CopyButton
          getText={() => buildInterviewPrompt(answers, t, settings, existing?.text ?? "")}
          label={i.copy}
          copiedLabel={i.copied}
          announce={i.copiedAnnounce}
          failText={t.work.copyFailed}
          failClassName="text-yellow"
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-orange px-5 font-bold text-orange transition hover:bg-orange hover:text-navy sm:w-auto sm:self-start"
        />
      </div>
    </div>
  );
}
