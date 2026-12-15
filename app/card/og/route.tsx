import { renderAppCard } from "@/lib/card";

export const dynamic = "force-dynamic";

export async function GET() {
  const image = await renderAppCard();
  image.headers.set("Cache-Control", "public, max-age=86400");
  return image;
}
