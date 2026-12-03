// Shared rules for the private feedback form. The database enforces the same limits
// (TCS-HQ migration 0032_class_feedback.sql), so the page and the table agree.

/** Names the exact quote-permission wording shown on the form. Change it when the wording changes. */
export const FEEDBACK_CONSENT_VERSION = "biu-feedback-2026-12-03-v1";

export const RATINGS = [1, 2, 3, 4, 5] as const;
export type Rating = (typeof RATINGS)[number];

export const BUILT_OPTIONS = ["yes", "started", "notyet"] as const;
export type Built = (typeof BUILT_OPTIONS)[number];

/** May Andres quote the testimonial? "no" is the default. */
export const QUOTE_OPTIONS = ["name", "anonymous", "no"] as const;
export type Quote = (typeof QUOTE_OPTIONS)[number];

export const LONG_MAX = 1000;
export const TESTIMONIAL_MAX = 600;
export const FEEDBACK_NAME_MAX = 100;
export const ROLE_MAX = 100;

export type FeedbackError = "rating" | "name" | "invalid" | "busy" | "unavailable" | "failed";

/** Remembers, in this browser only, that feedback was sent and the words to reuse on LinkedIn. */
export const FEEDBACK_KEY = "biu_masterbrain_feedback_v1";

export type SentFeedback = { testimonial: string };

const CHANGE_EVENT = "biu:feedback-change";

// Used when storage is blocked, so the thank-you screen still shows for this visit.
let memory: string | null = null;

/** The raw stored value, or "" when nothing was sent from this browser. */
export function feedbackSnapshot(): string {
  try {
    const v = window.localStorage.getItem(FEEDBACK_KEY);
    if (v !== null) return v;
  } catch {
    // storage blocked: fall back to memory
  }
  return memory ?? "";
}

export function subscribeFeedback(cb: () => void) {
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function parseSent(raw: string): SentFeedback | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (v.sent !== true) return null;
    return { testimonial: typeof v.testimonial === "string" ? v.testimonial.slice(0, TESTIMONIAL_MAX) : "" };
  } catch {
    return null;
  }
}

export function rememberSent(s: SentFeedback) {
  memory = JSON.stringify({ sent: true, testimonial: s.testimonial });
  try {
    window.localStorage.setItem(FEEDBACK_KEY, memory);
  } catch {
    // storage blocked: memory keeps it for this visit
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function forgetSent() {
  memory = null;
  try {
    window.localStorage.removeItem(FEEDBACK_KEY);
  } catch {
    // nothing to clear
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Cleans a one-line value. Returns "" when it is missing or empty, and null when it is not text or too long. */
export function oneLine(v: unknown, max: number): string | null {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") return null;
  const s = v.replace(/\s+/g, " ").trim();
  return s.length <= max ? s : null;
}

/** Cleans a paragraph and keeps its line breaks. Same returns as oneLine. */
export function paragraph(v: unknown, max: number): string | null {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") return null;
  const s = v.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return s.length <= max ? s : null;
}
