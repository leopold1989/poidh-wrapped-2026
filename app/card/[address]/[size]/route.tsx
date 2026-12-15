import { getAddress, isAddress } from "viem";
import { renderWalletCard, type CardSize } from "@/lib/card";
import { getWrap } from "@/lib/wrap";

export const dynamic = "force-dynamic";

const SIZES = new Set<CardSize>(["landscape", "story"]);

export async function GET(
  request: Request,
  context: { params: Promise<{ address: string; size: string }> },
) {
  const { address, size } = await context.params;
  if (!SIZES.has(size as CardSize) || !isAddress(address)) {
    return new Response("Not found", { status: 404 });
  }
  const checksum = getAddress(address);
  const result = await getWrap(checksum);
  if (!result.ok) {
    return new Response(result.message, { status: result.code === "upstream" ? 502 : 400 });
  }
  const image = await renderWalletCard(result.wrap, size as CardSize);
  const download = new URL(request.url).searchParams.get("download") === "1";
  const filename = `poidh-wrapped-2026-${checksum.slice(2, 8).toLowerCase()}-${size}.png`;
  image.headers.set("Cache-Control", "public, max-age=300");
  image.headers.set(
    "Content-Disposition",
    `${download ? "attachment" : "inline"}; filename="${filename}"`,
  );
  return image;
}
