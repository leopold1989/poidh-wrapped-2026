import { createPublicClient, fallback, http, isAddress } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const RPCS = [
  "https://ethereum.publicnode.com",
  "https://eth.llamarpc.com",
  "https://cloudflare-eth.com",
  "https://1rpc.io/eth",
];

const client = createPublicClient({
  chain: mainnet,
  transport: fallback(
    RPCS.map((url) => http(url, { timeout: 8_000 })),
    { rank: false },
  ),
});

const ENS_NAME = /^(?:[a-z0-9-]{1,63}\.)+[a-z]{2,}$/i;
const cache = new Map<string, { at: number; address: `0x${string}` | null }>();
const TTL_MS = 60 * 60 * 1000;

export function looksLikeEns(value: string): boolean {
  return value.length <= 253 && ENS_NAME.test(value) && !value.includes("..");
}

export async function resolveEnsName(name: string): Promise<`0x${string}` | null> {
  const normalized = normalize(name);
  const hit = cache.get(normalized);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.address;
  const address = await client.getEnsAddress({ name: normalized });
  const resolved = address && isAddress(address) ? address : null;
  cache.set(normalized, { at: Date.now(), address: resolved });
  return resolved;
}

export async function lookupEnsName(address: `0x${string}`): Promise<string | null> {
  try {
    const name = await client.getEnsName({ address });
    if (!name) return null;
    const back = await resolveEnsName(name);
    if (back?.toLowerCase() !== address.toLowerCase()) return null;
    return name;
  } catch {
    return null;
  }
}
