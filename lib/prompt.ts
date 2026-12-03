import type { Dict } from "./i18n";
import {
  type Answers,
  CORE_FIELDS,
  DEFAULT_SETTINGS,
  type DisclosureValue,
  type FieldId,
  type ModuleKey,
  type Settings,
  activeModules,
  hasValue,
  modulesForPath,
} from "./builder";
import { fmt } from "./format";

const DISCLOSURE_KEY: Record<DisclosureValue, "disclosureAlways" | "disclosureAsked" | "disclosureCaseByCase"> = {
  always: "disclosureAlways",
  asked: "disclosureAsked",
  caseByCase: "disclosureCaseByCase",
};

const MODULE_HEADING: Record<
  ModuleKey,
  | "businessHeading"
  | "storyHeading"
  | "proofHeading"
  | "audienceHeading"
  | "directionHeading"
  | "signatureHeading"
  | "aiHeading"
> = {
  business: "businessHeading",
  story: "storyHeading",
  proof: "proofHeading",
  audience: "audienceHeading",
  direction: "directionHeading",
  signature: "signatureHeading",
  ai: "aiHeading",
};

/** Trims a value. Line breaks inside long answers are kept as typed. */
function val(a: Answers, id: FieldId): string {
  return (a[id] ?? "").trim();
}

/** Drops trailing punctuation so a value can sit inside a sentence. */
function clause(s: string): string {
  return s.replace(/[\s.;,:]+$/, "");
}

/** The answered sections. Empty fields, and sections with no answers, are left out. */
function buildSections(a: Answers, t: Dict, s: Settings): string[] {
  const p = t.prompt;
  const sections: string[] = [];

  const line = (label: string, id: FieldId): string | null => {
    const v = val(a, id);
    return v ? `${label}: ${v}` : null;
  };

  const section = (heading: string, lines: (string | null)[]) => {
    const kept = lines.filter((l): l is string => Boolean(l));
    if (kept.length) sections.push([heading, ...kept].join("\n"));
  };

  section(p.voiceHeading, [
    line(p.voice_words, "voice_words"),
    line(p.voice_never, "voice_never"),
    line(p.voice_audience, "voice_audience"),
    line(p.voice_sample, "voice_sample"),
  ]);

  section(p.valuesHeading, [
    line(p.values_principles, "values_principles"),
    line(p.values_trust, "values_trust"),
    line(p.values_story, "values_story"),
  ]);

  const who = clause(val(a, "vp_who"));
  const what = clause(val(a, "vp_what"));
  const outcome = clause(val(a, "vp_outcome"));
  const vpLines: (string | null)[] =
    who && what && outcome
      ? [fmt(p.vpSentence, { vp_who: who, vp_what: what, vp_outcome: outcome })]
      : [line(p.vp_who, "vp_who"), line(p.vp_what, "vp_what"), line(p.vp_outcome, "vp_outcome")];
  vpLines.push(line(p.vp_proof, "vp_proof"));
  section(p.vpHeading, vpLines);

  const disclosure = val(a, "limits_disclosure") as DisclosureValue | "";
  const disclosureText = disclosure && DISCLOSURE_KEY[disclosure] ? p[DISCLOSURE_KEY[disclosure]] : "";
  section(p.limitsHeading, [
    line(p.limits_never, "limits_never"),
    line(p.limits_ask, "limits_ask"),
    disclosureText ? `${p.limits_disclosure}: ${disclosureText}` : null,
  ]);

  for (const m of activeModules(s)) {
    section(
      p[MODULE_HEADING[m.key]],
      m.fields.map((f) => line(p[f.id], f.id)),
    );
  }

  return sections;
}

/** How AI should turn the answers into a real Master Brain: analyzed and expanded, not copied. */
function buildBlock(t: Dict): string {
  const p = t.prompt;
  const steps = [p.build1, p.build2, p.build3, p.build4, p.build5, p.build6, p.build7, p.build8, p.build9, p.build10];
  return [p.buildHeading, p.buildIntro, ...steps.map((b, n) => `${n + 1}. ${b}`), p.buildNote].join("\n");
}

function rulesBlock(t: Dict): string {
  const p = t.prompt;
  return [p.rulesHeading, `1. ${p.rule1}`, `2. ${p.rule2}`, `3. ${p.rule3}`, `4. ${p.rule4}`, `5. ${p.rule5}`].join("\n");
}

/**
 * Builds the copy-paste prompt in the selected language.
 * Returns an empty string when there is nothing to assemble yet.
 */
export function buildPrompt(a: Answers, t: Dict, s: Settings = DEFAULT_SETTINGS): string {
  const sections = buildSections(a, t, s);
  if (!sections.length) return "";
  return [t.prompt.intro, ...sections, buildBlock(t), rulesBlock(t), t.prompt.closing].join("\n\n");
}

/** Questions from the Full version that have no answer yet, in page order. */
export function missingQuestions(a: Answers, t: Dict, s: Settings): string[] {
  const out: string[] = [];
  let vpAsked = false;
  for (const f of CORE_FIELDS) {
    if (hasValue(a, f.id)) continue;
    if (f.id === "vp_who" || f.id === "vp_what" || f.id === "vp_outcome") {
      // The three parts make one sentence, so they are asked as one question.
      if (!vpAsked) out.push(t.interview.vpQuestion);
      vpAsked = true;
    } else {
      out.push(t.fields[f.id].label);
    }
  }
  for (const m of modulesForPath(s.path)) {
    for (const f of m.fields) if (!hasValue(a, f.id)) out.push(t.fields[f.id].label);
  }
  return out;
}

/** A prompt that has AI interview the person on what is missing and then write the document. */
export function buildInterviewPrompt(a: Answers, t: Dict, s: Settings): string {
  const i = t.interview;
  const full: Settings = { ...s, level: "full" };
  const done = buildSections(a, t, full);
  const missing = missingQuestions(a, t, s);

  return [
    i.intro,
    [i.doneHeading, done.length ? done.join("\n\n") : i.nothingYet].join("\n"),
    [i.missingHeading, ...(missing.length ? missing.map((q, n) => `${n + 1}. ${q}`) : [i.nothingMissing])].join("\n"),
    [
      i.howHeading,
      ...[i.how1, i.how2, i.how3, i.how4, i.how5, i.how6].map((h, n) => `${n + 1}. ${h}`),
    ].join("\n"),
    [i.endHeading, i.end].join("\n"),
    buildBlock(t),
    rulesBlock(t),
    i.closing,
  ].join("\n\n");
}
