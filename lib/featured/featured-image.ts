import "server-only";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { putMarketImageObject } from "@/lib/market/market-r2";

export const MAX_FEATURED_BYTES = 10 * 1024 * 1024;
export async function optimizeFeaturedImage(bytes: Buffer) {
  const image = sharp(bytes, { failOn: "error", limitInputPixels: 40_000_000 });
  const meta = await image.metadata();
  if (!meta.format || !["jpeg", "png", "webp"].includes(meta.format) || (meta.pages ?? 1) > 1) throw new Error("Invalid image");
  return image.rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
}
export async function storeFeaturedImage(bytes: Buffer) {
  const name = `${randomUUID()}.webp`;
  await putMarketImageObject(`featured/images/${name}`, "image/webp", bytes);
  return `/api/featured/images/${name}`;
}
