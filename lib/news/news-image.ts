import "server-only";
import { randomUUID } from "node:crypto";
import { putMarketImageObject } from "@/lib/market/market-r2";
export async function storeNewsImage(bytes: Buffer) {
  const name = `${randomUUID()}.webp`;
  await putMarketImageObject(`news/images/${name}`, "image/webp", bytes);
  return `/api/news/images/${name}`;
}
