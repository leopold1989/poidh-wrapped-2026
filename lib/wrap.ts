import { getAddress, isAddress } from "viem";
import { cache } from "react";
import { looksLikeEns, lookupEnsName, resolveEnsName } from "./ens";
import { inYear } from "./time";
import { fetchAccountBundle, fetchPrize, mapPool } from "./poidh";
import { buildWrap } from "./summarize";
import type { Prize, WrapResult } from "./types";

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(null);
      },
    );
  });
}

export const getWrap = cache(async function getWrap(raw: string): Promise<WrapResult> {
  const input = raw.trim();
  if (!input || input.length > 300) {
    return {
      ok: false,
      code: "invalid",
      message: "Enter a wallet address or an ENS name, like name.eth.",
    };
  }

  let address: `0x${string}` | null = null;
  let typedEns: string | null = null;

  if (isAddress(input)) {
    address = getAddress(input);
  } else if (looksLikeEns(input)) {
    typedEns = input;
    try {
      const resolved = await resolveEnsName(input);
      address = resolved ? getAddress(resolved) : null;
    } catch {
      return {
        ok: false,
        code: "ens",
        message: `Could not resolve ${input} on Ethereum mainnet. Public ENS nodes did not answer.`,
      };
    }
    if (!address) {
      return {
        ok: false,
        code: "ens",
        message: `No Ethereum address is set for ${input}.`,
      };
    }
  } else {
    return {
      ok: false,
      code: "invalid",
      message: "That does not look like a 0x wallet address or an ENS name.",
    };
  }

  let bundle: Awaited<ReturnType<typeof fetchAccountBundle>>;
  try {
    bundle = await fetchAccountBundle(address);
  } catch {
    return {
      ok: false,
      code: "upstream",
      message:
        "poidh's public account feed did not respond. Nothing was filled in with sample data. Try again in a moment.",
    };
  }

  const prizes = new Map<string, Prize | null>();
  const urls: string[] = [];
  const seen = new Set<string>();
  for (const claim of bundle.account.claims) {
    if (claim.status !== "won" || claim.createdAt === null || !inYear(claim.createdAt)) continue;
    if (seen.has(claim.dataUrl)) continue;
    seen.add(claim.dataUrl);
    const local = bundle.account.bounties.find((bounty) => bounty.dataUrl === claim.dataUrl);
    if (local) {
      prizes.set(claim.dataUrl, { wei: local.bountyWei, currency: local.currency });
    } else {
      urls.push(claim.dataUrl);
    }
  }
  await mapPool(urls, 6, async (url) => {
    prizes.set(url, await fetchPrize(url));
  });

  let ensName = typedEns || bundle.profile.name;
  if (!ensName) {
    ensName = await withTimeout(lookupEnsName(address), 2_000);
  }

  return {
    ok: true,
    wrap: buildWrap({
      address,
      queriedAs: input,
      ensName,
      profileName: bundle.profile.name,
      farcaster: bundle.profile.farcaster,
      twitter: bundle.profile.twitter,
      pfpUrl: bundle.profile.pfpUrl,
      account: bundle.account,
      prizes,
    }),
  };
});
