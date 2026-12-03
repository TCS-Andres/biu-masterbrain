import type { Dict } from "./i18n";
import type { FieldId, Profile, RoundKey } from "./builder";

export type FieldCopy = { label: string; placeholder: string };
type FieldOverrides = Partial<Record<FieldId, Partial<FieldCopy>>>;
type StuckOverrides = Partial<Record<RoundKey, string>>;

/** A question's label and placeholder, with the wording for this profile when it has its own. */
export function fieldCopy(t: Dict, profile: Profile | null, id: FieldId): FieldCopy {
  const base = t.fields[id] as FieldCopy;
  if (!profile) return base;
  const own = (t.profiles[profile].fields as FieldOverrides)[id];
  return own ? { ...base, ...own } : base;
}

/** The "Not sure what to write?" tip for one of the four rounds, for this profile. */
export function roundStuck(t: Dict, profile: Profile | null, key: RoundKey): string {
  const b = t.builder;
  const base = { voice: b.round1Stuck, values: b.round2Stuck, vp: b.round3Stuck, limits: b.round4Stuck }[key];
  if (!profile) return base;
  return (t.profiles[profile].stuck as StuckOverrides)[key] || base;
}

export function roundTitle(t: Dict, key: RoundKey): string {
  const b = t.builder;
  return { voice: b.round1Title, values: b.round2Title, vp: b.round3Title, limits: b.round4Title }[key];
}
