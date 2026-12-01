// Builds the two made-up example PDFs in public/ejemplos with the same code the page uses.
// Run from the project root: npx tsx scripts/build-examples.ts
import fs from "node:fs";
import path from "node:path";
import es from "../content/es.json";
import { sanitizeAnswers, sanitizeSettings } from "../lib/builder";
import { downloadAnswersPdf } from "../lib/pdf";

const root = process.cwd();

// The PDF code loads fonts and images by URL. Here they come from /public instead.
globalThis.fetch = (async (url: string) => {
  const bytes = fs.readFileSync(path.join(root, "public", url));
  return new Response(new Uint8Array(bytes));
}) as unknown as typeof fetch;

async function main() {
  for (const name of ["estudiante", "negocio"]) {
    const raw: unknown = JSON.parse(fs.readFileSync(path.join(root, "scripts/examples", `${name}.json`), "utf8"));
    const out = `public/ejemplos/ejemplo-${name}.pdf`;
    const t = { ...es, pdf: { ...es.pdf, fileName: out } };
    await downloadAnswersPdf(sanitizeAnswers(raw), t, "es", sanitizeSettings(raw), es.pdf.exampleNote);
    console.log(out);
  }
}

void main();
