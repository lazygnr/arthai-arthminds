import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export type PdfDoc = Awaited<ReturnType<typeof loadPdf>>;

export function loadPdf(data: ArrayBuffer | Uint8Array | string) {
  const src = typeof data === "string" ? { url: data } : { data };
  return pdfjsLib.getDocument({ ...src, isEvalSupported: false }).promise;
}

/** Extracts text per page, annotated with page markers the AI can cite. */
export async function extractText(doc: Awaited<ReturnType<typeof loadPdf>>) {
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((it) => ("str" in it ? it.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    pages.push(`[[page ${i}]] ${text}`);
    page.cleanup();
  }
  return { pages, text: pages.join("\n") };
}

export const MAX_PDF_BYTES = 25 * 1024 * 1024;

export function validatePdf(file: File): string | null {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return `${file.name} is not a PDF.`;
  if (file.size > MAX_PDF_BYTES) return `${file.name} is larger than 25 MB.`;
  if (file.size === 0) return `${file.name} is empty.`;
  return null;
}

export function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120);
}
