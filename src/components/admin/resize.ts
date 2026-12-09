/**
 * Shrinks a photo in the browser before upload (phones produce 5–12 MB files;
 * Vercel accepts 4.5 MB per request) and reads its dimensions for <Image>.
 */
const MAX_EDGE = 2400;

export async function prepareImage(file: File): Promise<{ file: File; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;

  // GIFs may be animated, and small files don't need re-encoding.
  if (file.type === "image/gif" || (Math.max(width, height) <= MAX_EDGE && file.size < 1_500_000)) {
    bitmap.close();
    return { file, width, height };
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  let blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.85));
  // Older Safari can't encode WebP and silently returns PNG.
  if (!blob || blob.type !== "image/webp") blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
  if (!blob) return { file, width, height };

  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  const name = file.name.replace(/\.[^.]+$/, "") + "." + ext;
  return { file: new File([blob], name, { type: blob.type }), width: w, height: h };
}
