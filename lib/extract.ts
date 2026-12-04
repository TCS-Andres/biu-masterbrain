// Reads the text out of a Master Brain file, entirely in the browser. Nothing is uploaded.

import { PDF_WORKER_URL } from "@/config/site";
import { EXISTING_MAX_CHARS } from "./builder";

export type ExtractError = "type" | "size" | "empty" | "read";

export class ExtractFailure extends Error {
  constructor(public code: ExtractError) {
    super(code);
  }
}

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export const ACCEPT = [
  ".pdf",
  ".docx",
  ".txt",
  ".md",
  ".markdown",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "text/markdown",
].join(",");

type Kind = "pdf" | "docx" | "text";

function kindOf(file: File): Kind | null {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf") || file.type === "application/pdf") return "pdf";
  if (name.endsWith(".docx") || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    return "docx";
  }
  if (/\.(txt|md|markdown|text)$/.test(name) || file.type === "text/plain" || file.type === "text/markdown") return "text";
  return null;
}

/** Normal line breaks, no trailing spaces, at most one blank line in a row. */
export function tidy(s: string): string {
  return s
    .replace(/\r\n?/g, "\n")
    .replace(/ /g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractText(file: File): Promise<{ text: string; trimmed: boolean }> {
  const kind = kindOf(file);
  if (!kind) throw new ExtractFailure("type");
  if (file.size > MAX_FILE_BYTES) throw new ExtractFailure("size");
  let raw: string;
  try {
    const buf = await file.arrayBuffer();
    raw = kind === "pdf" ? await pdfText(buf) : kind === "docx" ? await docxText(buf) : decodeText(buf);
  } catch {
    throw new ExtractFailure("read");
  }
  const text = tidy(raw);
  if (!text) throw new ExtractFailure("empty");
  return { text: text.slice(0, EXISTING_MAX_CHARS), trimmed: text.length > EXISTING_MAX_CHARS };
}

/** UTF-8 first; files saved by older Windows editors fall back to Windows-1252. */
function decodeText(buf: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buf).replace(/^﻿/, "");
  } catch {
    return new TextDecoder("windows-1252").decode(buf);
  }
}

/** PDF text through pdf.js, loaded only when someone picks a PDF. Scanned PDFs have no text. */
async function pdfText(buf: ArrayBuffer): Promise<string> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
  const task = pdfjs.getDocument({ data: new Uint8Array(buf) });
  const doc = await task.promise;
  try {
    const pages: string[] = [];
    let length = 0;
    for (let n = 1; n <= doc.numPages && length <= EXISTING_MAX_CHARS; n++) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      let out = "";
      let lastY: number | null = null;
      for (const item of content.items) {
        if (!("str" in item)) continue;
        const y = item.transform[5];
        // A new baseline means a new line, even when the PDF does not mark it.
        if (lastY !== null && Math.abs(y - lastY) > 2 && !out.endsWith("\n")) out += "\n";
        out += item.str;
        if (item.hasEOL) out += "\n";
        lastY = y;
      }
      pages.push(out);
      length += out.length;
      page.cleanup();
    }
    return pages.join("\n\n");
  } finally {
    await task.destroy();
  }
}

/** A .docx is a zip file. Its text lives in word/document.xml. */
async function docxText(buf: ArrayBuffer): Promise<string> {
  return wordXmlToText(await unzipEntry(buf, "word/document.xml"));
}

/** Paragraphs become lines. Deleted tracked changes and field codes are dropped. */
export function wordXmlToText(xml: string): string {
  return decodeEntities(
    xml
      .replace(/<w:delText\b[^>]*>[\s\S]*?<\/w:delText>/g, "")
      .replace(/<w:instrText\b[^>]*>[\s\S]*?<\/w:instrText>/g, "")
      .replace(/<w:tab\/>/g, "\t")
      .replace(/<w:(?:br|cr)\b[^>]*\/>/g, "\n")
      .replace(/<\/w:p>/g, "\n")
      .replace(/<[^>]+>/g, ""),
  );
}

function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|lt|gt|amp|quot|apos);/gi, (m, e: string) => {
    const k = e.toLowerCase();
    if (k === "lt") return "<";
    if (k === "gt") return ">";
    if (k === "amp") return "&";
    if (k === "quot") return '"';
    if (k === "apos") return "'";
    const code = k.startsWith("#x") ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10);
    return Number.isFinite(code) ? String.fromCodePoint(code) : m;
  });
}

/** Reads one file out of a zip archive, using the browser's own decompression. */
export async function unzipEntry(buf: ArrayBuffer, name: string): Promise<string> {
  const v = new DataView(buf);
  const decoder = new TextDecoder();

  // The end-of-central-directory record sits in the last 22 bytes, plus any comment.
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
    if (v.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("Not a zip file");

  const count = v.getUint16(eocd + 10, true);
  let p = v.getUint32(eocd + 16, true);
  for (let n = 0; n < count; n++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error("Bad zip directory");
    const method = v.getUint16(p + 10, true);
    const size = v.getUint32(p + 20, true);
    const nameLen = v.getUint16(p + 28, true);
    const extraLen = v.getUint16(p + 30, true);
    const commentLen = v.getUint16(p + 32, true);
    const local = v.getUint32(p + 42, true);
    const entry = decoder.decode(new Uint8Array(buf, p + 46, nameLen));
    if (entry === name) {
      const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
      const data = new Uint8Array(buf, start, size);
      if (method === 0) return decoder.decode(data);
      if (method !== 8) throw new Error("Unsupported zip compression");
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return await new Response(stream).text();
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error(`${name} not found`);
}
