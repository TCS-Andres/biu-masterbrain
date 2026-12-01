"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { STORAGE_KEY } from "@/config/site";
import {
  type Answers,
  DEFAULT_SETTINGS,
  type FieldId,
  type Settings,
  sanitizeAnswers,
  sanitizeSettings,
  toStored,
} from "./builder";

type Ctx = {
  answers: Answers;
  setAnswer: (id: FieldId, value: string) => void;
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  clearAll: () => void;
  /** False when the browser refuses localStorage. Answers then live in memory only. */
  storageOk: boolean;
  /** Increments after each successful save, so the UI can announce it. */
  saveCount: number;
};

const AnswersContext = createContext<Ctx | null>(null);

export function AnswersProvider({ children }: { children: React.ReactNode }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [storageOk, setStorageOk] = useState(true);
  const [saveCount, setSaveCount] = useState(0);
  const loaded = useRef(false);
  const dirty = useRef(false);

  useEffect(() => {
    let restored: Answers = {};
    let restoredSettings: Settings = DEFAULT_SETTINGS;
    let ok = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        restored = sanitizeAnswers(parsed);
        restoredSettings = sanitizeSettings(parsed);
      }
    } catch {
      ok = false;
    }
    loaded.current = true;
    // Restoring saved answers can only happen in the browser, after mount.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!ok) setStorageOk(false);
    if (Object.keys(restored).length) setAnswers(restored);
    setSettingsState(restoredSettings);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!loaded.current || !dirty.current) return;
    try {
      const stored = toStored(answers, settings);
      if (Object.keys(stored).length) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSaveCount((n) => n + 1);
    } catch {
      setStorageOk(false);
    }
  }, [answers, settings]);

  const setAnswer = useCallback((id: FieldId, value: string) => {
    dirty.current = true;
    setAnswers((prev) => {
      const next = { ...prev };
      if (value === "") delete next[id];
      else next[id] = value;
      return next;
    });
  }, []);

  const setSettings = useCallback((patch: Partial<Settings>) => {
    dirty.current = true;
    setSettingsState((prev) => ({ ...prev, ...patch }));
  }, []);

  const clearAll = useCallback(() => {
    dirty.current = true;
    setAnswers({});
    setSettingsState(DEFAULT_SETTINGS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing stored to remove.
    }
  }, []);

  const value = useMemo(
    () => ({ answers, setAnswer, settings, setSettings, clearAll, storageOk, saveCount }),
    [answers, setAnswer, settings, setSettings, clearAll, storageOk, saveCount],
  );
  return <AnswersContext.Provider value={value}>{children}</AnswersContext.Provider>;
}

export function useAnswers(): Ctx {
  const ctx = useContext(AnswersContext);
  if (!ctx) throw new Error("useAnswers must be used inside AnswersProvider");
  return ctx;
}
