import { cuttingPlanPageSvgs, cuttingPlanSvg, cuttingPlanText, type CuttingExportOptions } from "./cutting-plan-document";

export type CuttingFileFormat = "jpg" | "pdf" | "svg" | "txt";
export type PreparedCuttingFile = { blob: Blob; filename: string; format: CuttingFileFormat };

async function svgToJpeg(svg: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const sourceWidth = image.naturalWidth;
    const sourceHeight = image.naturalHeight;
    // Stay below mobile browser canvas limits on unusually long projects.
    const scale = Math.min(1, 30000 / sourceHeight, 80000000 / (sourceWidth * sourceHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(sourceWidth * scale));
    canvas.height = Math.max(1, Math.floor(sourceHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => b ? resolve(b) : reject(new Error("JPEG encoding failed")), "image/jpeg", 0.92));
    return { bytes: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Prepare first, then let the visitor's second click download/share synchronously (important on iOS). */
export async function prepareCuttingPlanFile(format: CuttingFileFormat, fileBase: string, o: CuttingExportOptions): Promise<PreparedCuttingFile> {
  const filename = `${fileBase}-loikeplaan.${format}`;
  if (format === "txt") return { blob: new Blob([cuttingPlanText(o)], { type: "text/plain;charset=utf-8" }), filename, format };
  if (format === "svg") return { blob: new Blob([cuttingPlanSvg(o)], { type: "image/svg+xml;charset=utf-8" }), filename, format };
  if (format === "jpg") {
    const image = await svgToJpeg(cuttingPlanSvg(o));
    return { blob: new Blob([image.bytes], { type: "image/jpeg" }), filename, format };
  }

  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${o.project.name || "Warmotech"} — ${o.tr({ et: "Lõikeplaan", en: "Cutting plan", ru: "План раскроя" })}`);
  pdf.setCreator("Estplast Warmotech Optimator");
  for (const svg of cuttingPlanPageSvgs(o)) {
    const raster = await svgToJpeg(svg);
    const image = await pdf.embedJpg(raster.bytes);
    const page = pdf.addPage([841.89, 595.28]);
    page.drawImage(image, { x: 0, y: 0, width: 841.89, height: 595.28 });
  }
  const bytes = await pdf.save();
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return { blob: new Blob([buffer], { type: "application/pdf" }), filename, format };
}

export function downloadPreparedCuttingFile(prepared: PreparedCuttingFile) {
  const url = URL.createObjectURL(prepared.blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = prepared.filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export async function deliverPreparedCuttingFile(prepared: PreparedCuttingFile) {
  const file = new File([prepared.blob], prepared.filename, { type: prepared.blob.type });
  const touch = matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: prepared.filename });
      return;
    } catch (error) {
      if ((error as DOMException).name === "AbortError") return;
    }
  }
  downloadPreparedCuttingFile(prepared);
}
