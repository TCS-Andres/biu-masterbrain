// Site-wide settings. Change values here, not inside components.

/**
 * Do NOT turn this on until Andres has written permission from Broward
 * International University to use its logo. When true, the page shows
 * /public/brand/biu-logo.png next to the BIU credit line, so add that file first.
 */
export const SHOW_BIU_LOGO = false;

export const CALENDLY_URL = "https://calendly.com/andres-hdw/30min";
export const WEBSITE_URL = "https://www.mycreativestrategist.com";
export const WEBSITE_LABEL = "mycreativestrategist.com";
export const CONTACT_EMAIL = "andres@mycreativestrategist.com";

/** Andres' LinkedIn profile, from his own site (itsandresdiaz.com). */
export const LINKEDIN_URL = "https://www.linkedin.com/in/andresediaz/";
export const LINKEDIN_LABEL = "in/andresediaz";
/** Opens the LinkedIn post composer. People paste the draft themselves; LinkedIn does not take text in the link. */
export const LINKEDIN_POST_URL = "https://www.linkedin.com/feed/?shareActive=true";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://biu-masterbrain.vercel.app";

/** Andres' affiliate link. The note next to it says so, keep both together. */
export const DICTATION_URL = "https://wisprflow.ai/r?ANDRES500";

/** Made-up examples, built by scripts/build-examples.ts. */
export const EXAMPLE_PDFS = {
  student: "/ejemplos/ejemplo-estudiante.pdf",
  business: "/ejemplos/ejemplo-negocio.pdf",
};

/** Search engines stay out unless NEXT_PUBLIC_NOINDEX is explicitly "false". */
export const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX !== "false";

/** The pdf.js worker, copied from pdfjs-dist by scripts/copy-pdf-worker.mjs. */
export const PDF_WORKER_URL = "/vendor/pdf.worker.min.mjs";

/** One localStorage key holds every answer. */
export const STORAGE_KEY = "biu_masterbrain_v1";
/** An uploaded or pasted Master Brain, kept apart from the answers because it can be long. */
export const EXISTING_KEY = "biu_masterbrain_existing_v1";
export const LANG_KEY = "biu_masterbrain_lang";

export const SECTION_IDS = [
  "que-es",
  "cuatro-partes",
  "como-funciona",
  "builder",
  "a-trabajar",
  "andres",
  "agenda",
  "preguntas",
  "opinion",
] as const;
export type SectionId = (typeof SECTION_IDS)[number];
