import { headers } from "next/headers";

export async function getOrigin(): Promise<string> {
  const headerList = await headers();
  const host = (headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "localhost:3000")
    .split(",")[0]
    .trim();
  const protoHeader = headerList.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto =
    protoHeader || (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
