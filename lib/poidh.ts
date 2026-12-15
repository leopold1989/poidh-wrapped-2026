import { bountyDataUrl, chainOf, safeBountyUrl, safeHttpsImage } from "./chains";
import { parseWei } from "./format";
import { toUnix } from "./time";
import type { BountyRecord, ClaimRecord, NormalizedAccount, Prize } from "./types";

const ACCOUNT_URL = /^https:\/\/poidh\.xyz\/account\/0x[a-fA-F0-9]{40}\/data$/;
const DATA_URL = /^https:\/\/poidh\.xyz\/(mainnet|arbitrum|base)\/bounty\/\d+\/data$/;
const responseCache = new Map<string, { at: number; body: unknown }>();
const RESPONSE_TTL_MS = 5 * 60 * 1000;

async function readJson(url: string, timeoutMs: number): Promise<unknown> {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || parsed.hostname !== "poidh.xyz") {
    throw new Error("refused host");
  }
  const hit = responseCache.get(url);
  if (hit && Date.now() - hit.at < RESPONSE_TTL_MS) return hit.body;
  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      "user-agent": "poidh-wrapped/1.0",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`poidh returned ${response.status}`);
  }
  const body: unknown = await response.json();
  responseCache.set(url, { at: Date.now(), body });
  if (responseCache.size > 12) {
    const oldest = responseCache.keys().next().value;
    if (oldest) responseCache.delete(oldest);
  }
  return body;
}

function asId(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) return Number(value);
  return null;
}

function asText(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const text = value.replace(/\s+/g, " ").trim();
  return text.slice(0, 240) || fallback;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function normalizeAccount(raw: unknown): NormalizedAccount {
  const root = asRecord(raw);
  const bountiesRaw = Array.isArray(root?.bounties) ? root.bounties : [];
  const claimsRaw = Array.isArray(root?.claims) ? root.claims : [];
  const commentsRaw = Array.isArray(root?.comments) ? root.comments : [];
  const bounties: BountyRecord[] = [];
  const claims: ClaimRecord[] = [];
  let skipped = 0;

  for (const item of bountiesRaw) {
    const row = asRecord(item);
    const id = asId(row?.bountyId);
    const chain = chainOf(row?.chain, row?.chainId);
    if (!row || id === null || !chain) {
      skipped += 1;
      continue;
    }
    const relationship = asRecord(row.relationship);
    bounties.push({
      id,
      chain,
      title: asText(row.title, "Untitled bounty"),
      url: safeBountyUrl(row.url, chain, id),
      status: asText(row.status, "unknown"),
      statusLabel: asText(row.statusLabel, asText(row.status, "unknown")),
      createdAt: toUnix(row.createdAt),
      created: relationship?.createdByProfile === true,
      funded: relationship?.fundedByProfile === true,
      contributionWei: parseWei(relationship?.contributionAmount),
      bountyWei: parseWei(row.amount),
      currency: asText(row.currency, "eth").toLowerCase(),
      dataUrl: bountyDataUrl(chain, id),
    });
  }

  for (const item of claimsRaw) {
    const row = asRecord(item);
    const bounty = asRecord(row?.bounty);
    const id = asId(row?.claimId);
    const bountyId = asId(bounty?.bountyId);
    const chain = chainOf(row?.chain ?? bounty?.chain, row?.chainId ?? bounty?.chainId);
    if (!row || id === null || bountyId === null || !chain) {
      skipped += 1;
      continue;
    }
    claims.push({
      id,
      chain,
      title: asText(row.title, "Untitled claim"),
      url: safeBountyUrl(bounty?.url, chain, bountyId),
      bountyId,
      bountyTitle: asText(bounty?.title, "Untitled bounty"),
      dataUrl: bountyDataUrl(chain, bountyId),
      status: asText(row.claimStatus, "unknown"),
      createdAt: toUnix(row.createdAt),
    });
  }

  const commentTimes = commentsRaw.map((item) => toUnix(asRecord(item)?.createdAt));
  return { bounties, claims, commentTimes, skipped };
}

export function profileFields(rawProfile: unknown): {
  name: string | null;
  farcaster: string | null;
  twitter: string | null;
  pfpUrl: string | null;
} {
  const profile = asRecord(rawProfile);
  const name = typeof profile?.name === "string" ? profile.name.trim() : "";
  const farcaster =
    typeof profile?.farcasterHandle === "string" ? profile.farcasterHandle.trim() : "";
  const twitter =
    typeof profile?.twitterHandle === "string" ? profile.twitterHandle.trim() : "";
  return {
    name: name || null,
    farcaster: farcaster || null,
    twitter: twitter || null,
    pfpUrl: safeHttpsImage(profile?.pfpUrl),
  };
}

export async function fetchAccountBundle(address: `0x${string}`): Promise<{
  account: NormalizedAccount;
  profile: ReturnType<typeof profileFields>;
}> {
  const url = `https://poidh.xyz/account/${address}/data`;
  if (!ACCOUNT_URL.test(url)) throw new Error("bad account url");
  const json = await readJson(url, 25_000);
  const root = asRecord(json);
  if (!root || !Array.isArray(root.bounties) || !Array.isArray(root.claims)) {
    throw new Error("unexpected account payload");
  }
  return { account: normalizeAccount(json), profile: profileFields(root.profile) };
}

export async function fetchPrize(dataUrl: string): Promise<Prize | null> {
  if (!DATA_URL.test(dataUrl)) return null;
  try {
    const json = await readJson(dataUrl, 12_000);
    const row = asRecord(json);
    if (!row) return null;
    const currency = asText(row.currency, "eth").toLowerCase();
    return { wei: parseWei(row.amount), currency };
  } catch {
    return null;
  }
}

export async function mapPool<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>,
): Promise<void> {
  if (items.length === 0) return;
  let index = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index];
      index += 1;
      await worker(current);
    }
  });
  await Promise.all(runners);
}
