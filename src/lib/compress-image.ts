/** Shrinks an image in the browser to a JPEG of about 300 KB (public storage buckets are blocked, so images travel as data URLs). */
export async function compressImage(file: File, maxBytes = 320_000): Promise<string> {
  const bmp = await createImageBitmap(file);
  let side = 1920;
  for (let pass = 0; pass < 4; pass++, side = Math.round(side * 0.8)) {
    const sc = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    const ctx = c.getContext("2d")!; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(bmp, 0, 0, c.width, c.height);
    for (const q of [0.85, 0.75, 0.65, 0.55]) {
      const url = c.toDataURL("image/jpeg", q);
      if (url.length * 0.75 <= maxBytes) return url;
    }
  }
  throw new Error("Pilt jäi liiga suureks");
}
