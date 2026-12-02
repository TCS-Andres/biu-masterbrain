// The entry wall: name and email to get into the page (lead capture, not a paywall).
// The database enforces the same limits (TCS-HQ migration 0031_class_leads.sql).

/** localStorage key that remembers this browser already got in. */
export const ENTRY_KEY = "biu_masterbrain_entry";

/** Names the exact consent wording shown on the wall. Change it when the wording changes. */
export const CONSENT_VERSION = "biu-2026-12-02-v1";

export const LEAD_NAME_MAX = 100;
export const EMAIL_MAX = 254;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const CHANGE_EVENT = "biu:entry-change";

/** True once this browser has passed the wall. */
export function hasEntered(): boolean {
  try {
    return window.localStorage.getItem(ENTRY_KEY) === "1";
  } catch {
    return false;
  }
}

/** Remembers the visitor got in. If storage is blocked, the wall stays open for this visit only. */
export function markEntered() {
  try {
    window.localStorage.setItem(ENTRY_KEY, "1");
  } catch {
    // storage blocked: fall through, the in-memory flag below still lets them in
  }
  memoryEntered = true;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

let memoryEntered = false;

export function entrySnapshot() {
  return memoryEntered || hasEntered();
}

export function subscribeEntry(cb: () => void) {
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
