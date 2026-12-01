// The shape of the questionnaire. Copy (labels, placeholders) lives in content/*.json.

export type CoreFieldId =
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
  | "limits_disclosure";

export type ModuleFieldId =
  | "biz_what"
  | "biz_offers"
  | "biz_problem"
  | "biz_process"
  | "biz_different"
  | "biz_promise"
  | "biz_faq"
  | "biz_next"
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
  | "ai_tasks";

export type FieldId = CoreFieldId | ModuleFieldId;

export type FieldType = "short" | "long" | "select";
export type FieldDef = { id: FieldId; type: FieldType; optional?: boolean };

export type DisclosureValue = "always" | "asked" | "caseByCase";
export const DISCLOSURE_OPTIONS: DisclosureValue[] = ["always", "asked", "caseByCase"];

export type RoundKey = "voice" | "values" | "vp" | "limits";
export type RoundDef = { key: RoundKey; n: number; fields: FieldDef[] };

export const ROUNDS: RoundDef[] = [
  {
    key: "voice",
    n: 1,
    fields: [
      { id: "voice_words", type: "short" },
      { id: "voice_never", type: "short" },
      { id: "voice_audience", type: "short" },
      { id: "voice_sample", type: "long", optional: true },
    ],
  },
  {
    key: "values",
    n: 2,
    fields: [
      { id: "values_principles", type: "long" },
      { id: "values_trust", type: "short" },
      { id: "values_story", type: "long", optional: true },
    ],
  },
  {
    key: "vp",
    n: 3,
    fields: [
      { id: "vp_who", type: "short" },
      { id: "vp_what", type: "short" },
      { id: "vp_outcome", type: "short" },
      { id: "vp_proof", type: "long", optional: true },
    ],
  },
  {
    key: "limits",
    n: 4,
    fields: [
      { id: "limits_never", type: "long" },
      { id: "limits_ask", type: "long" },
      { id: "limits_disclosure", type: "select" },
    ],
  },
];

// The Full version. Every module question is optional.
export type ModuleKey = "business" | "story" | "proof" | "audience" | "direction" | "signature" | "ai";
export type ModuleFieldDef = { id: ModuleFieldId; type: "short" | "long"; optional: true };
export type ModuleDef = { key: ModuleKey; fields: ModuleFieldDef[]; businessOnly?: boolean };

const short = (id: ModuleFieldId): ModuleFieldDef => ({ id, type: "short", optional: true });
const long = (id: ModuleFieldId): ModuleFieldDef => ({ id, type: "long", optional: true });

export const MODULES: ModuleDef[] = [
  {
    key: "business",
    businessOnly: true,
    fields: [
      long("biz_what"),
      long("biz_offers"),
      long("biz_problem"),
      long("biz_process"),
      long("biz_different"),
      long("biz_promise"),
      long("biz_faq"),
      short("biz_next"),
    ],
  },
  { key: "story", fields: [long("story_path"), long("story_turning"), long("story_beliefs")] },
  {
    key: "proof",
    fields: [long("proof_experience"), long("proof_education"), long("proof_results"), long("proof_skills")],
  },
  { key: "audience", fields: [long("aud_ideal"), long("aud_needs"), short("aud_value"), long("aud_notfit")] },
  { key: "direction", fields: [long("dir_goal"), long("dir_future"), long("dir_strengths"), long("dir_obstacle")] },
  { key: "signature", fields: [short("sig_phrases"), long("sig_story"), long("sig_lesson"), short("sig_known")] },
  { key: "ai", fields: [long("ai_always"), long("ai_tasks")] },
];

/** Essential shows the four rounds from class. Full adds the modules. */
export type Level = "core" | "full";
export type Path = "personal" | "business";
export type Settings = { level: Level; path: Path };
export const DEFAULT_SETTINGS: Settings = { level: "core", path: "personal" };

/** Modules for this person, whatever the level. */
export function modulesForPath(path: Path): ModuleDef[] {
  return MODULES.filter((m) => !m.businessOnly || path === "business");
}

/** Modules on screen right now. Only these go into the prompt and the PDF. */
export function activeModules(s: Settings): ModuleDef[] {
  return s.level === "full" ? modulesForPath(s.path) : [];
}

export const CORE_FIELDS: FieldDef[] = ROUNDS.flatMap((r) => r.fields);
export const ALL_FIELDS: FieldDef[] = [...CORE_FIELDS, ...MODULES.flatMap((m) => m.fields)];
export const REQUIRED_FIELDS: FieldDef[] = CORE_FIELDS.filter((f) => !f.optional);

export type Answers = Partial<Record<FieldId, string>>;

export function hasValue(a: Answers, id: FieldId): boolean {
  return (a[id] ?? "").trim().length > 0;
}

export function countRequired(a: Answers, fields: FieldDef[] = REQUIRED_FIELDS) {
  const req = fields.filter((f) => !f.optional);
  return { done: req.filter((f) => hasValue(a, f.id)).length, total: req.length };
}

export function countAnswered(a: Answers, fields: FieldDef[]) {
  return { done: fields.filter((f) => hasValue(a, f.id)).length, total: fields.length };
}

/** True when anything on screen has been answered. */
export function hasActiveAnswers(a: Answers, s: Settings): boolean {
  return [...CORE_FIELDS, ...activeModules(s).flatMap((m) => m.fields)].some((f) => hasValue(a, f.id));
}

/** Copy unlocks once every required field in Round 1 and Round 4 has content. */
export function canCopyPrompt(a: Answers): boolean {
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

/** Level and path are saved next to the answers, under the same key. */
export function sanitizeSettings(raw: unknown): Settings {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    level: r._level === "full" ? "full" : "core",
    path: r._path === "business" ? "business" : "personal",
  };
}

/** What goes into storage. Empty answers with default settings leave nothing behind. */
export function toStored(a: Answers, s: Settings): Record<string, string> {
  const out: Record<string, string> = { ...(a as Record<string, string>) };
  if (s.level !== DEFAULT_SETTINGS.level) out._level = s.level;
  if (s.path !== DEFAULT_SETTINGS.path) out._path = s.path;
  return out;
}
