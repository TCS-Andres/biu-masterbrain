// The shape of the questionnaire. Copy (labels, placeholders) lives in content/*.json.

/** Who the Master Brain is for. Picks the first round, the deeper module and some wording. */
export type Profile = "student" | "educator" | "professional" | "entrepreneur";
export const PROFILES: Profile[] = ["student", "educator", "professional", "entrepreneur"];

export type FieldId =
  // The four rounds from class, for everyone.
  | "voice_words"
  | "voice_never"
  | "voice_audience"
  | "voice_sample"
  | "values_principles"
  | "values_trust"
  | "values_story"
  | "vp_who"
  | "vp_what"
  | "vp_outcome"
  | "vp_proof"
  | "limits_never"
  | "limits_ask"
  | "limits_disclosure"
  // Each profile's own round.
  | "stu_program"
  | "stu_interests"
  | "stu_projects"
  | "stu_ai_rules"
  | "edu_teach"
  | "edu_credentials"
  | "edu_method"
  | "edu_ai_rules"
  | "pro_role"
  | "pro_company"
  | "pro_company_voice"
  | "pro_ai_rules"
  | "biz_what"
  | "biz_offers"
  | "biz_stage"
  | "biz_channels"
  // Each profile's deeper module in the Full version.
  | "stu_courses"
  | "stu_activities"
  | "stu_feedback"
  | "stu_help"
  | "edu_courses"
  | "edu_outcomes"
  | "edu_materials"
  | "edu_challenges"
  | "edu_beyond"
  | "pro_offers"
  | "pro_competitors"
  | "pro_messages"
  | "pro_work"
  | "pro_team"
  | "pro_goals"
  | "biz_problem"
  | "biz_process"
  | "biz_different"
  | "biz_competitors"
  | "biz_promise"
  | "biz_faq"
  | "biz_next"
  // Modules every profile gets in the Full version.
  | "story_path"
  | "story_turning"
  | "story_beliefs"
  | "proof_experience"
  | "proof_education"
  | "proof_results"
  | "proof_skills"
  | "aud_ideal"
  | "aud_needs"
  | "aud_value"
  | "aud_notfit"
  | "dir_goal"
  | "dir_future"
  | "dir_strengths"
  | "dir_obstacle"
  | "sig_phrases"
  | "sig_story"
  | "sig_lesson"
  | "sig_known"
  | "ai_always"
  | "ai_tasks"
  // "Anything else?", for everyone, in both versions.
  | "extra_notes";

export type FieldType = "short" | "long" | "select";
export type FieldDef = { id: FieldId; type: FieldType; optional?: boolean };

export type DisclosureValue = "always" | "asked" | "caseByCase";
export const DISCLOSURE_OPTIONS: DisclosureValue[] = ["always", "asked", "caseByCase"];

const short = (id: FieldId): FieldDef => ({ id, type: "short" });
const long = (id: FieldId): FieldDef => ({ id, type: "long" });
const optShort = (id: FieldId): FieldDef => ({ id, type: "short", optional: true });
const optLong = (id: FieldId): FieldDef => ({ id, type: "long", optional: true });

/** The four rounds from class. */
export type RoundKey = "voice" | "values" | "vp" | "limits";
export type RoundDef = { key: RoundKey; fields: FieldDef[] };

export const ROUNDS: RoundDef[] = [
  {
    key: "voice",
    fields: [short("voice_words"), short("voice_never"), short("voice_audience"), optLong("voice_sample")],
  },
  { key: "values", fields: [long("values_principles"), short("values_trust"), optLong("values_story")] },
  { key: "vp", fields: [short("vp_who"), short("vp_what"), short("vp_outcome"), optLong("vp_proof")] },
  {
    key: "limits",
    fields: [long("limits_never"), long("limits_ask"), { id: "limits_disclosure", type: "select" }],
  },
];

/** The round that comes first once a profile is picked, in both versions. */
export const PROFILE_ROUNDS: Record<Profile, FieldDef[]> = {
  student: [short("stu_program"), long("stu_interests"), optLong("stu_projects"), optLong("stu_ai_rules")],
  educator: [short("edu_teach"), long("edu_credentials"), optLong("edu_method"), optLong("edu_ai_rules")],
  professional: [short("pro_role"), long("pro_company"), optLong("pro_company_voice"), optLong("pro_ai_rules")],
  entrepreneur: [long("biz_what"), long("biz_offers"), optShort("biz_stage"), optShort("biz_channels")],
};

// The Full version. Every module question is optional.
export type ModuleKey =
  | "school"
  | "teaching"
  | "company"
  | "business"
  | "story"
  | "proof"
  | "audience"
  | "direction"
  | "signature"
  | "ai";
export type ModuleDef = { key: ModuleKey; fields: FieldDef[] };

/** Each profile's deeper module. It comes first in the Full version. */
export const PROFILE_MODULES: Record<Profile, ModuleDef> = {
  student: {
    key: "school",
    fields: [optLong("stu_courses"), optLong("stu_activities"), optLong("stu_feedback"), optLong("stu_help")],
  },
  educator: {
    key: "teaching",
    fields: [
      optLong("edu_courses"),
      optLong("edu_outcomes"),
      optLong("edu_materials"),
      optLong("edu_challenges"),
      optLong("edu_beyond"),
    ],
  },
  professional: {
    key: "company",
    fields: [
      optLong("pro_offers"),
      optLong("pro_competitors"),
      optLong("pro_messages"),
      optLong("pro_work"),
      optLong("pro_team"),
      optLong("pro_goals"),
    ],
  },
  entrepreneur: {
    key: "business",
    fields: [
      optLong("biz_problem"),
      optLong("biz_process"),
      optLong("biz_different"),
      optLong("biz_competitors"),
      optLong("biz_promise"),
      optLong("biz_faq"),
      optShort("biz_next"),
    ],
  },
};

/** Modules every profile gets in the Full version. */
export const SHARED_MODULES: ModuleDef[] = [
  { key: "story", fields: [optLong("story_path"), optLong("story_turning"), optLong("story_beliefs")] },
  {
    key: "proof",
    fields: [optLong("proof_experience"), optLong("proof_education"), optLong("proof_results"), optLong("proof_skills")],
  },
  { key: "audience", fields: [optLong("aud_ideal"), optLong("aud_needs"), optShort("aud_value"), optLong("aud_notfit")] },
  {
    key: "direction",
    fields: [optLong("dir_goal"), optLong("dir_future"), optLong("dir_strengths"), optLong("dir_obstacle")],
  },
  {
    key: "signature",
    fields: [optShort("sig_phrases"), optLong("sig_story"), optLong("sig_lesson"), optShort("sig_known")],
  },
  { key: "ai", fields: [optLong("ai_always"), optLong("ai_tasks")] },
];

/** "Anything else?", shown to everyone just before the prompt. */
export const EXTRA_FIELD: FieldDef = optLong("extra_notes");

/** Essential shows the profile round and the four rounds from class. Full adds the modules. */
export type Level = "core" | "full";
export type Settings = { level: Level; profile: Profile | null };
export const DEFAULT_SETTINGS: Settings = { level: "core", profile: null };

export function profileRound(profile: Profile | null): FieldDef[] {
  return profile ? PROFILE_ROUNDS[profile] : [];
}

/** Modules for this person, whatever the level. */
export function modulesFor(profile: Profile | null): ModuleDef[] {
  return profile ? [PROFILE_MODULES[profile], ...SHARED_MODULES] : SHARED_MODULES;
}

/** Modules on screen right now. Only these go into the prompt and the PDF. */
export function activeModules(s: Settings): ModuleDef[] {
  return s.level === "full" ? modulesFor(s.profile) : [];
}

export const CORE_FIELDS: FieldDef[] = ROUNDS.flatMap((r) => r.fields);

/** Every field on screen right now, in page order. */
export function shownFields(s: Settings): FieldDef[] {
  return [...profileRound(s.profile), ...CORE_FIELDS, ...activeModules(s).flatMap((m) => m.fields), EXTRA_FIELD];
}

/** Required fields for this profile: its own round plus the four rounds. */
export function requiredFields(profile: Profile | null): FieldDef[] {
  return [...profileRound(profile), ...CORE_FIELDS].filter((f) => !f.optional);
}

export const ALL_FIELDS: FieldDef[] = (() => {
  const all = [
    ...PROFILES.flatMap((p) => PROFILE_ROUNDS[p]),
    ...CORE_FIELDS,
    ...PROFILES.flatMap((p) => PROFILE_MODULES[p].fields),
    ...SHARED_MODULES.flatMap((m) => m.fields),
    EXTRA_FIELD,
  ];
  const seen = new Set<FieldId>();
  return all.filter((f) => (seen.has(f.id) ? false : (seen.add(f.id), true)));
})();

export type Answers = Partial<Record<FieldId, string>>;

export function hasValue(a: Answers, id: FieldId): boolean {
  return (a[id] ?? "").trim().length > 0;
}

export function countRequired(a: Answers, fields: FieldDef[]) {
  const req = fields.filter((f) => !f.optional);
  return { done: req.filter((f) => hasValue(a, f.id)).length, total: req.length };
}

export function countAnswered(a: Answers, fields: FieldDef[]) {
  return { done: fields.filter((f) => hasValue(a, f.id)).length, total: fields.length };
}

/** True when anything on screen has been answered. */
export function hasActiveAnswers(a: Answers, s: Settings): boolean {
  return shownFields(s).some((f) => hasValue(a, f.id));
}

/**
 * Copy unlocks once every required field in "Your voice" and "Your limits" has content,
 * or as soon as there is an existing Master Brain to improve.
 */
export function canCopyPrompt(a: Answers, hasExisting = false): boolean {
  if (hasExisting) return true;
  return ROUNDS.filter((r) => r.key === "voice" || r.key === "limits")
    .flatMap((r) => r.fields)
    .filter((f) => !f.optional)
    .every((f) => hasValue(a, f.id));
}

/** Only keeps known fields with string values, so old or tampered storage cannot break the page. */
export function sanitizeAnswers(raw: unknown): Answers {
  const out: Answers = {};
  if (!raw || typeof raw !== "object") return out;
  for (const f of ALL_FIELDS) {
    const v = (raw as Record<string, unknown>)[f.id];
    if (typeof v !== "string") continue;
    if (f.type === "select" && !DISCLOSURE_OPTIONS.includes(v as DisclosureValue)) continue;
    out[f.id] = v;
  }
  return out;
}

/**
 * Level and profile are saved next to the answers, under the same key.
 * Before profiles existed, the Full version asked "for me" or "for my business":
 * "for my business" becomes the entrepreneur profile, so those answers still show.
 */
export function sanitizeSettings(raw: unknown): Settings {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const stored = PROFILES.find((p) => p === r._profile) ?? null;
  return {
    level: r._level === "full" ? "full" : "core",
    profile: stored ?? (r._path === "business" ? "entrepreneur" : null),
  };
}

/** What goes into storage. Empty answers with default settings leave nothing behind. */
export function toStored(a: Answers, s: Settings): Record<string, string> {
  const out: Record<string, string> = { ...(a as Record<string, string>) };
  if (s.level !== DEFAULT_SETTINGS.level) out._level = s.level;
  if (s.profile) out._profile = s.profile;
  return out;
}

/** A Master Brain the person already has, uploaded or pasted. It never leaves the browser. */
export type Existing = { name: string; text: string };

/** About 10,000 words. Enough for any Master Brain, small enough to paste into a chat. */
export const EXISTING_MAX_CHARS = 60000;

export function sanitizeExisting(raw: unknown): Existing | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.text !== "string" || !r.text.trim()) return null;
  return {
    name: typeof r.name === "string" ? r.name.slice(0, 200) : "",
    text: r.text.slice(0, EXISTING_MAX_CHARS),
  };
}

export function wordCount(s: string): number {
  const m = s.trim().match(/\S+/g);
  return m ? m.length : 0;
}
