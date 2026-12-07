import type { WindowEstimate } from "./windows";

/** Studio's page-aware crop workflow, loaded only after a user scan. */
export async function openingPreviews(data: string, windows: WindowEstimate[]): Promise<WindowEstimate[]> {
  const pages = new Map<number, HTMLCanvasElement>();
  if (data.startsWith("data:application/pdf")) {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
    const bytes = Uint8Array.from(atob(data.slice(data.indexOf(",") + 1)), (c) => c.charCodeAt(0));
    const doc = await pdfjs.getDocument({ data: bytes }).promise;
    try {
      for (const n of new Set(windows.map((w) => w.page ?? 1))) {
        if (n < 1 || n > doc.numPages) continue;
        const page = await doc.getPage(n);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width; canvas.height = viewport.height;
        const context = canvas.getContext("2d");
        if (!context) continue;
        await page.render({ canvas, canvasContext: context, viewport }).promise;
        pages.set(n, canvas);
      }
    } finally { await doc.loadingTask.destroy(); }
  } else {
    const image = new Image(); image.src = data; await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
    canvas.getContext("2d")?.drawImage(image, 0, 0); pages.set(1, canvas);
  }
  return windows.map((w) => {
    const src = pages.get(w.page ?? 1), box = w.box;
    if (!src || !box || box.w <= 0 || box.h <= 0) return w;
    const x = Math.max(0, box.x - 0.03), y = Math.max(0, box.y - 0.03);
    const width = Math.min(1 - x, box.w + 0.06) * src.width;
    const height = Math.min(1 - y, box.h + 0.06) * src.height;
    const canvas = document.createElement("canvas"), scale = Math.min(1, 480 / width);
    canvas.width = Math.max(1, width * scale); canvas.height = Math.max(1, height * scale);
    canvas.getContext("2d")?.drawImage(src, x * src.width, y * src.height, width, height, 0, 0, canvas.width, canvas.height);
    return { ...w, preview: canvas.toDataURL("image/jpeg", 0.8) };
  });
}