// Copies the pdf.js worker into public/vendor so the upload can read PDFs in the browser.
// Runs before dev and build, so the worker always matches the installed pdfjs-dist.
import fs from "node:fs";
import path from "node:path";

const src = path.join(process.cwd(), "node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs");
const dir = path.join(process.cwd(), "public/vendor");
fs.mkdirSync(dir, { recursive: true });
fs.copyFileSync(src, path.join(dir, "pdf.worker.min.mjs"));
