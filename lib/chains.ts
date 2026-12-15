export const CHAIN_ORDER = ["mainnet", "arbitrum", "base"] as const;

export type ChainKey = (typeof CHAIN_ORDER)[number];

export const CHAIN_LABEL: Record<ChainKey, string> = {
  mainnet: "Ethereum",
  arbitrum: "Arbitrum",
  base: "Base",
};

export function chainOf(chain: unknown, chainId: unknown): ChainKey | null {
  const id =
    typeof chainId === "number"
      ? chainId
      : typeof chainId === "string" && /^\d+$/.test(chainId)
        ? Number(chainId)
        : null;
  if (id === 1) return "mainnet";
  if (id === 42161) return "arbitrum";
  if (id === 8453) return "base";
  if (id !== null) return null;
  const name = typeof chain === "string" ? chain.toLowerCase() : "";
  if (name === "mainnet" || name === "ethereum" || name === "eth") return "mainnet";
  if (name === "arbitrum" || name === "arb") return "arbitrum";
  if (name === "base") return "base";
  return null;
}

export function bountyPageUrl(chain: ChainKey, id: number): string {
  return `https://poidh.xyz/${chain}/bounty/${id}`;
}

export function bountyDataUrl(chain: ChainKey, id: number): string {
  return `https://poidh.xyz/${chain}/bounty/${id}/data`;
}

export function safeBountyUrl(url: unknown, chain: ChainKey, id: number): string {
  const fallback = bountyPageUrl(chain, id);
  if (typeof url !== "string") return fallback;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.hostname !== "poidh.xyz") return fallback;
    if (!new RegExp(`^/${chain}/bounty/${id}/?$`).test(parsed.pathname)) return fallback;
    return fallback;
  } catch {
    return fallback;
  }
}

export function safeHttpsImage(url: unknown): string | null {
  if (typeof url !== "string" || url.length > 500) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}
