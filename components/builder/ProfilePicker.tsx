"use client";

import { useI18n } from "@/lib/i18n";
import { useAnswers } from "@/lib/answers";
import { PROFILES, type Profile } from "@/lib/builder";
import ChoiceCards from "./ChoiceCards";

/** Step 1: who the Master Brain is for. Changing it never deletes answers. */
export default function ProfilePicker() {
  const { t } = useI18n();
  const { settings, setSettings } = useAnswers();
  const p = t.profiles;
  return (
    <div id="profile-picker" data-anchor className="mt-8">
      <ChoiceCards<Profile>
        name="profile"
        legend={p.legend}
        hint={p.hint}
        value={settings.profile}
        onChange={(profile) => setSettings({ profile })}
        options={PROFILES.map((k) => ({ value: k, title: p[k].title, body: p[k].body }))}
      />
    </div>
  );
}
