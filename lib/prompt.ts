import type { Dict } from "./i18n";
import {
  type Answers,
  CORE_FIELDS,
  DEFAULT_SETTINGS,
  type DisclosureValue,
  EXTRA_FIELD,
  type FieldId,
  type Settings,
  activeModules,
  hasValue,
  modulesFor,
  profileRound,
} from "./builder";
import { fieldCopy } from "./copy";
import { fmt } from "./format";

const DISCLOSURE_KEY: Record<DisclosureValue, "disclosureAlways" | "disclosureAsked" | "disclosureCaseByCase"> = {
  always: "disclosureAlways",
  asked: "disclosureAsked",
  caseByCase: "disclosureCaseByCase",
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

  if (s.profile) {
    section(
      p.profiles[s.profile].heading,
      profileRound(s.profile).map((f) => line(p[f.id], f.id)),
    );
  }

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
      p.modules[m.key],
      m.fields.map((f) => line(p[f.id], f.id)),
    );
  }

  // "Anything else?" goes in as written, with no label.
  section(p.extraHeading, [val(a, EXTRA_FIELD.id) || null]);

  return sections;
}

/** "MY PROFILE: ...", so AI knows whose Master Brain this is before it reads anything else. */
function profileLine(t: Dict, s: Settings): string | null {
  return s.profile ? t.prompt.profiles[s.profile].line : null;
}

/** The Master Brain they already have, fenced off so AI can tell it apart from the new answers. */
function existingBlock(t: Dict, text: string): string {
  const p = t.prompt;
  return [p.existingHeading, p.existingNote, p.existingStart, text, p.existingEnd].join("\n");
}

/** How AI should turn the answers into a real Master Brain: analyzed and expanded, not copied. */
function buildBlock(t: Dict, s: Settings, updating: boolean): string {
  const p = t.prompt;
  const steps = [
    p.build1,
    p.build2,
    // The profile's own section sits right after "Who I am".
    ...(s.profile ? [p.profiles[s.profile].step] : []),
    p.build3,
    p.build4,
    p.build5,
    p.build6,
    p.build7,
    p.build8,
    p.build9,
    p.build10,
  ];
  return [
    p.buildHeading,
    p.buildIntro,
    ...steps.map((b, n) => `${n + 1}. ${b}`),
    p.buildNote,
    ...(updating ? [p.updateNote] : []),
  ].join("\n");
}

function rulesBlock(t: Dict, s: Settings): string {
  const p = t.prompt;
  const rules = [p.rule1, p.rule2, p.rule3, p.rule4, p.rule5, ...(s.profile ? [p.profiles[s.profile].rule] : [])];
  return [p.rulesHeading, ...rules.map((r, n) => `${n + 1}. ${r}`)].join("\n");
}

/**
 * Builds the copy-paste prompt in the selected language.
 * With an existing Master Brain, it asks AI to update that document instead of starting over.
 * Returns an empty string when there is nothing to assemble yet.
 */
export function buildPrompt(a: Answers, t: Dict, s: Settings = DEFAULT_SETTINGS, existing = ""): string {
  const p = t.prompt;
  const sections = buildSections(a, t, s);
  const current = existing.trim();
  if (!sections.length && !current) return "";
  const parts: (string | null)[] = current
    ? [
        p.introUpdate,
        profileLine(t, s),
        existingBlock(t, current),
        sections.length ? p.newAnswers : null,
        ...sections,
        buildBlock(t, s, true),
        rulesBlock(t, s),
        p.closingUpdate,
      ]
    : [p.intro, profileLine(t, s), ...sections, buildBlock(t, s, false), rulesBlock(t, s), p.closing];
  return parts.filter((x): x is string => Boolean(x)).join("\n\n");
}

/** Questions from the Full version that have no answer yet, in page order. */
export function missingQuestions(a: Answers, t: Dict, s: Settings): string[] {
  const out: string[] = [];
  const ask = (id: FieldId) => out.push(fieldCopy(t, s.profile, id).label);

  for (const f of profileRound(s.profile)) if (!hasValue(a, f.id)) ask(f.id);

  let vpAsked = false;
  for (const f of CORE_FIELDS) {
    if (hasValue(a, f.id)) continue;
    if (f.id === "vp_who" || f.id === "vp_what" || f.id === "vp_outcome") {
      // The three parts make one sentence, so they are asked as one question.
      if (!vpAsked) out.push(t.interview.vpQuestion);
      vpAsked = true;
    } else {
      ask(f.id);
    }
  }
  for (const m of modulesFor(s.profile)) {
    for (const f of m.fields) if (!hasValue(a, f.id)) ask(f.id);
  }
  if (!hasValue(a, EXTRA_FIELD.id)) ask(EXTRA_FIELD.id);
  return out;
}

/** A prompt that has AI interview the person on what is missing and then write the document. */
export function buildInterviewPrompt(a: Answers, t: Dict, s: Settings, existing = ""): string {
  const i = t.interview;
  const full: Settings = { ...s, level: "full" };
  const done = buildSections(a, t, full);
  const missing = missingQuestions(a, t, s);
  const current = existing.trim();

  const parts: (string | null)[] = [
    current ? i.introExisting : i.intro,
    profileLine(t, s),
    current ? existingBlock(t, current) : null,
    [i.doneHeading, done.length ? done.join("\n\n") : i.nothingYet].join("\n"),
    [i.missingHeading, ...(missing.length ? missing.map((q, n) => `${n + 1}. ${q}`) : [i.nothingMissing])].join("\n"),
    [
      i.howHeading,
      ...[i.how1, i.how2, i.how3, i.how4, i.how5, i.how6].map((h, n) => `${n + 1}. ${h}`),
    ].join("\n"),
    [i.endHeading, current ? i.endExisting : i.end].join("\n"),
    buildBlock(t, s, Boolean(current)),
    rulesBlock(t, s),
    i.closing,
  ];
  return parts.filter((x): x is string => Boolean(x)).join("\n\n");
}
