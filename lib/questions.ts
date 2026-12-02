// Shared rules for the questions board. The database enforces the same limits
// (TCS-HQ migration 0030_class_questions.sql), so the page and the table agree.

/** The board this page posts to. The table's insert policy lists the events it accepts. */
export const QUESTIONS_EVENT = "biu-2026-12-02";

export const QUESTION_MIN = 3;
export const QUESTION_MAX = 500;
export const NAME_MAX = 60;

/** How often an open page checks the board for new questions. */
export const QUESTIONS_REFRESH_MS = 15_000;

/** Links are refused so the board cannot carry spam. */
export const LINK_PATTERN = /(https?:\/\/|www\.)/i;

export type BoardQuestion = {
  id: string;
  created_at: string;
  name: string | null;
  question: string;
};

export type PostError = "invalid" | "links" | "duplicate" | "busy" | "unavailable" | "failed";

/** Fired on window after a question is posted, so every board on the page refreshes. */
export const QUESTION_POSTED_EVENT = "biu:question-posted";
