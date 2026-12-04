# BIU Master Brain

Single-page site for the MasterClass "Identidad primero, herramientas después: el Master Brain profesional para usar la IA con criterio", presented at Aula Virtual SUJIS, Broward International University, on Wednesday, December 2, 2026.

Visitors read what a Master Brain is, answer a short questionnaire, copy one prompt that loads their Master Brain into Claude, ChatGPT or Gemini, use ready-made prompts, learn who Andres is, can book an informational call about the professional version, and can post a question on the class questions board.

The questionnaire runs in the browser. There are no accounts and no server-side storage of answers. The page stores two things on the server: the name and email people give at the entry wall, and what they post on the questions board, which is public by design.

## Run it locally

You need Node 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3011. Change the port with `PORT=4000 npm run dev`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server on port 3011 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build on port 3011 |
| `npm run lint` | ESLint (Next.js core web vitals and TypeScript rules) |
| `npm run typecheck` | TypeScript check |
| `npm run check:i18n` | Fails if any key is missing in `content/es.json` or `content/en.json` |
| `npm run check:dashes` | Fails if an em dash appears anywhere in the project |

## Edit the copy

Every visible string lives in two files with the same keys:

- `content/es.json` for Spanish (the default language)
- `content/en.json` for English

Components never hard-code text. Change a string in the JSON file, save, and the page updates.

A few notes:

- Text inside `{curly}` braces is filled in by the page, for example `{done} of {total} required answers`. Keep the braces and the word inside them.
- The `prompt` block is the template for the copy-paste prompt. Each language has its own version, and the page uses the one for the language the visitor picked.
- Links, the Calendly URL and the email address live in `config/site.ts`.

## Add the Spanish strings

`content/es.json` holds a full Spanish draft in neutral Latin American Spanish (informal "tú"), using the same terms as the class deck. It still needs review by Andres' team. A few values match English on purpose: language and tool names, and the sign-off "The Creative Strategist. Built with Excellence."

To edit or approve the Spanish copy:

1. Open `content/es.json`.
2. Change any value you want. Do not rename or delete keys.
3. Run `npm run check:i18n`. It fails if a key is missing in either file and tells you how many Spanish strings still match the English ones.
4. Run `npm run check:dashes` to make sure no em dash slipped in.

TypeScript also checks `es.json` against `en.json`, so `npm run build` fails if the two files drift apart.

## Profiles, Essential and Full

- **Step 1, profile.** Visitors pick Student, Educator, Professional (works for a company) or Entrepreneur. Nothing is picked by default. The profile adds its own first round (4 questions, 2 required), its own deeper module in Full, a profile line and a profile section in the prompt, and one extra rule for AI. It also swaps some labels, placeholders and tips (`profiles.<name>.fields` and `profiles.<name>.stuck` in `content/*.json`). Changing the profile never deletes answers; only the current profile's questions go into the prompt and the PDF.
- **Step 2, version.** **Essential** is the profile round plus the four class rounds (11 required answers, 13 with a profile). It is the default. **Full** adds the profile's module plus six shared modules (story, proof, audience, direction, signature, AI rules), all optional.
- **Anything else.** One optional "Anything else?" box sits before the prompt for every profile, in both versions.
- **Step 3, existing Master Brain (optional).** Visitors can upload a PDF, Word (.docx), .txt or .md file, or paste the text. It is read in the browser (`lib/extract.ts`: pdf.js for PDF, the browser's own unzip for .docx), capped at 60,000 characters and stored in `localStorage` under `biu_masterbrain_existing_v1`. With one loaded, the prompt asks AI to update that document instead of starting over, and the copy button unlocks even before the required answers.
- pdf.js runs its worker from `/vendor/pdf.worker.min.mjs`, which `scripts/copy-pdf-worker.mjs` copies from `node_modules` before every `dev` and `build`. It is not committed.
- Before profiles, Full asked "For me" or "For my business". Saved answers with "For my business" open as the Entrepreneur profile.
- The copied prompt asks AI to write the Master Brain itself, not just load the answers: it analyzes and expands them into ten sections (eleven with a profile: summary, who I am, the profile's section, value proposition, audience, voice, values, strengths, analysis, limits, instructions for AI) and tells people to save it once in a Claude or ChatGPT Project or a Gemini Gem.
- The interview prompt carries every answer (and the existing Master Brain, if there is one), asks AI to go through the missing questions one at a time, and then writes the document with the same sections.
- The questions live in `lib/builder.ts` (shape) and `content/*.json` (wording). To add one, add its id in both places and its label in the `prompt` block.

## Examples

`public/ejemplos/` holds two made-up Master Brains in Spanish, a student and a business, written the way the page's prompt asks AI to write one: ten sections, including an analysis, with gaps marked `[COMPLETAR]`. Their source answers are in `scripts/examples/*.json`; the finished documents and the design live in `scripts/examples/build_master_brains.py`. Rebuild the PDFs (needs Chrome) with:

```bash
python3 scripts/examples/build_master_brains.py
```

## Dictation note

A small note in the builder links to Wispr Flow with Andres' affiliate link (`DICTATION_URL` in `config/site.ts`). The text under it discloses that and says it is an outside app. Keep the disclosure if the link stays.

## Language switch

- Spanish is the default.
- The ES | EN toggle in the header switches every string, including the generated prompt.
- The choice is remembered in `localStorage`.
- `?lang=en` and `?lang=es` in the URL override the saved choice.

## Answers and privacy

- All answers, the profile and the version the visitor picked are saved in `localStorage` under `biu_masterbrain_v1`. An uploaded or pasted Master Brain is saved under `biu_masterbrain_existing_v1`. Neither is ever sent to a server.
- If the browser blocks storage, answers stay in memory for the visit and the page shows a short notice.
- "Clear all answers" asks for confirmation in a dialog on the page, then wipes both keys.
- The PDF is generated in the browser with jsPDF and contains only the answers, not the prompt.
- Vercel Web Analytics records page views only. The URL is reduced to origin and path before it is sent, and no answers, prompts or field text are ever sent anywhere.

## Entry wall (lead capture)

Before the page, a wall asks for a name and an email. It is lead capture, not a paywall.

- It says Andres may email them about this class and their Master Brain, and that they can unsubscribe anytime. A separate, unchecked box opts them in to other emails from The Creative Strategist.
- Sign ups go to the TCS-HQ Supabase table `public.class_leads` (HQ migration `0031_class_leads.sql`) through `app/api/leads/route.ts`. The anon key can only insert there; nobody can read leads from a browser. Each row keeps `marketing_opt_in` and `consent_version` (`CONSENT_VERSION` in `lib/lead.ts`), so you know what each person agreed to. Change that version when the wording changes.
- It never locks anyone out: if saving fails or takes more than 6 seconds, the visitor gets in anyway. The browser remembers it (`biu_masterbrain_entry` in localStorage), so returning visitors skip it.
- One row per email per class; signing up again from another device is ignored.
- Names and emails are never logged or sent to analytics.

## Questions board

Section 08 lets visitors post a question, with a name or anonymously, and shows every question to everyone, newest first. It refreshes every 15 seconds.

- Questions live in the TCS-HQ Supabase project, table `public.class_questions` (HQ migration `0030_class_questions.sql`).
- The page reads and writes only through its own route, `app/api/questions/route.ts`, with the project's anon key. Row level security lets that key add a question to this board and read visible questions. It cannot edit, delete, hide or backdate one, and it cannot read anything else in HQ.
- Questions show right away. Links are refused, questions are 3 to 500 characters, the same question twice is refused, and posting is capped at 4 per visitor per minute and 40 per minute for the whole board.
- To take a question down, set `hidden` to true on its row in the Supabase table editor.
- No IP address, email or device data is stored. Question text is never sent to analytics or logs.
- Environment variables: `SUPABASE_URL` and `SUPABASE_ANON_KEY` (see below). Without them the board says it is unavailable and the rest of the page works.
- The board is tied to one event, `QUESTIONS_EVENT` in `lib/questions.ts`. A new class needs a new event id here and in the table's insert policy.

## Feedback and LinkedIn

Section 09 ("Tu opinión") asks for private feedback after the class. The hero links to it (`#opinion`), so the follow-up email can too.

- The form asks for a 1 to 5 rating (the only required answer), whether they built their Master Brain, what was most useful, what to improve, a one or two sentence testimonial, an optional name and role, and whether Andres may quote the testimonial: with their name, without it, or not at all (the default).
- Answers go to the TCS-HQ Supabase table `public.class_feedback` (HQ migration `0032_class_feedback.sql`) through `app/api/feedback/route.ts`. The anon key can only insert there; nobody can read feedback from a browser. Read it in the Supabase table editor. Each row keeps `quote` and `consent_version` (`FEEDBACK_CONSENT_VERSION` in `lib/feedback.ts`); change that version when the permission wording changes.
- Nothing from this form is shown on the page, sent to analytics or logged. No IP address, email or device data is stored.
- After sending, everyone sees the same LinkedIn step, whatever their rating: their testimonial ready to copy for a recommendation (with the steps, since LinkedIn only lets connections recommend), and a draft post they can edit and copy. LinkedIn does not take text in a link, so nothing is posted for them. The browser remembers the testimonial (`biu_masterbrain_feedback_v1` in localStorage) so the step is still there after a reload.
- Links live in `config/site.ts`: `LINKEDIN_URL` (also shown in "¿Quién es Andrés?") and `LINKEDIN_POST_URL`.

## BIU logo

The BIU logo is off by default. BIU is credited in text only.

When Andres has written permission from Broward International University:

1. Add the logo file as `public/brand/biu-logo.png`.
2. Set `SHOW_BIU_LOGO = true` in `config/site.ts`.

## Brand assets

- `public/brand/` holds The Creative Strategist logos: navy banner, black text, gradient and white text, plus trimmed web versions and the PDF cover band.
- `public/andres.jpg` is the headshot used in the deck.
- `public/fonts/` holds Quicksand and DM Sans TTF files used to embed the brand fonts in the PDF.
- `assets/` holds the fonts used to draw the Open Graph image.

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_NOINDEX` | `true` | Keeps the page out of search engines. Set it to `false` after the event to allow indexing, then redeploy. |
| `NEXT_PUBLIC_SITE_URL` | `https://biu-masterbrain.vercel.app` | Public URL used for Open Graph links. |
| `SUPABASE_URL` | none | TCS-HQ Supabase URL, for the questions board. Server only. |
| `SUPABASE_ANON_KEY` | none | TCS-HQ anon key, for the questions board. Server only. |

Copy `.env.example` to `.env.local` to set them locally.

## Deploy

The project deploys on Vercel, team `the-creative-strategist`, project `biu-masterbrain`.

- Pushing to `main` on GitHub deploys to production at https://biu-masterbrain.vercel.app.
- Every pull request gets its own preview URL.
- To deploy from your machine instead: `vercel --prod` (after `vercel link`).

Set the environment variables in the Vercel project settings. Web Analytics must be turned on in the project's Analytics tab for page views to show up.

## Security headers

`next.config.ts` sends `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` and a `Permissions-Policy`. The CSP allows the Calendly inline widget and Vercel Web Analytics. If you add another third-party script, add its host to the CSP first.

## Calendly

The last section presents the paid, professional Master Brain. Its call is informational: it explains the process and the next steps, it is not a free working session. The booking button opens https://calendly.com/andres-hdw/30min in a new tab. The inline calendar below the button only loads when that section is close to the screen. If the Calendly script is blocked or never draws, the calendar hides itself and the button stays as the way to book.

The Creative Strategist. Built with Excellence.
