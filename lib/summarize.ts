import { CHAIN_LABEL, CHAIN_ORDER, type ChainKey } from "./chains";
import { shortAddress } from "./format";
import { formatMonth, inYear, monthIndex } from "./time";
import type { ChainTotals, NormalizedAccount, Prize, Wrap } from "./types";

const EMPTY_CHAIN = (): ChainTotals => ({
  created: 0,
  funded: 0,
  claims: 0,
  won: 0,
  ethInWei: 0n,
  ethEarnedWei: 0n,
});

function blankChains(): Record<ChainKey, ChainTotals> {
  return {
    mainnet: EMPTY_CHAIN(),
    arbitrum: EMPTY_CHAIN(),
    base: EMPTY_CHAIN(),
  };
}

export function buildWrap(input: {
  address: `0x${string}`;
  queriedAs: string;
  ensName: string | null;
  profileName: string | null;
  farcaster: string | null;
  twitter: string | null;
  pfpUrl: string | null;
  account: NormalizedAccount;
  prizes: Map<string, Prize | null>;
}): Wrap {
  const chains = blankChains();
  const monthCounts = new Array<number>(12).fill(0);
  let created = 0;
  let funded = 0;
  let ethInWei = 0n;
  let ethInCanceledWei = 0n;
  let openCreated = 0;
  let outside = input.account.skipped;
  let biggestIn: Wrap["biggestIn"] = null;

  const bounties = input.account.bounties
    .filter((bounty) => {
      if (bounty.createdAt === null || !inYear(bounty.createdAt)) {
        outside += 1;
        return false;
      }
      return true;
    })
    .sort((a, b) => b.createdAt! - a.createdAt!);

  for (const bounty of bounties) {
    const chain = chains[bounty.chain];
    const participated = bounty.funded || bounty.created;
    if (bounty.created) {
      created += 1;
      chain.created += 1;
      if (bounty.status === "in_progress") openCreated += 1;
    }
    if (bounty.funded) {
      funded += 1;
      chain.funded += 1;
    }
    if (participated && bounty.currency === "eth" && bounty.contributionWei > 0n) {
      ethInWei += bounty.contributionWei;
      chain.ethInWei += bounty.contributionWei;
      if (bounty.status === "canceled") ethInCanceledWei += bounty.contributionWei;
      if (!biggestIn || bounty.contributionWei > biggestIn.wei) {
        biggestIn = {
          title: bounty.title,
          url: bounty.url,
          wei: bounty.contributionWei,
        };
      }
    }
    monthCounts[monthIndex(bounty.createdAt!)] += 1;
  }

  let claims = 0;
  let won = 0;
  let pending = 0;
  let notSelected = 0;
  let canceledClaims = 0;
  let ethEarnedWei = 0n;
  let winsMissingAmount = 0;
  let nonEthWins = 0;
  let biggestWin: Wrap["biggestWin"] = null;
  const paidBounties = new Set<string>();

  const claimRows = input.account.claims
    .filter((claim) => {
      if (claim.createdAt === null || !inYear(claim.createdAt)) {
        outside += 1;
        return false;
      }
      return true;
    })
    .sort((a, b) => b.createdAt! - a.createdAt!)
    .map((claim) => {
      claims += 1;
      const chain = chains[claim.chain];
      chain.claims += 1;
      monthCounts[monthIndex(claim.createdAt!)] += 1;
      let earnedWei: bigint | null = null;
      if (claim.status === "won") {
        won += 1;
        chain.won += 1;
        const key = `${claim.chain}:${claim.bountyId}`;
        if (!paidBounties.has(key)) {
          paidBounties.add(key);
          const prize = input.prizes.get(claim.dataUrl);
          if (!prize) {
            winsMissingAmount += 1;
          } else if (prize.currency !== "eth") {
            nonEthWins += 1;
          } else {
            earnedWei = prize.wei;
            ethEarnedWei += prize.wei;
            chain.ethEarnedWei += prize.wei;
            if (!biggestWin || prize.wei > biggestWin.wei) {
              biggestWin = { title: claim.title, url: claim.url, wei: prize.wei };
            }
          }
        }
      } else if (claim.status === "pending") {
        pending += 1;
      } else if (claim.status === "not_selected") {
        notSelected += 1;
      } else if (claim.status === "bounty_canceled") {
        canceledClaims += 1;
      }
      return { ...claim, earnedWei };
    });

  let comments = 0;
  for (const createdAt of input.account.commentTimes) {
    if (createdAt !== null && inYear(createdAt)) comments += 1;
    else outside += 1;
  }

  let busiestCount = 0;
  let busiestMonthIndex = -1;
  monthCounts.forEach((count, index) => {
    if (count > busiestCount) {
      busiestCount = count;
      busiestMonthIndex = index;
    }
  });
  const busiestMonth =
    busiestMonthIndex >= 0
      ? {
          label: formatMonth(Date.UTC(2026, busiestMonthIndex, 1) / 1000),
          count: busiestCount,
        }
      : null;

  let favoriteChain: ChainKey | null = null;
  let favoriteScore = 0;
  for (const key of CHAIN_ORDER) {
    const chain = chains[key];
    const score = chain.created + chain.funded + chain.claims;
    if (score > favoriteScore) {
      favoriteScore = score;
      favoriteChain = key;
    }
  }

  const ensName = input.ensName || input.profileName;
  const handle = input.farcaster?.replace(/^@/, "") || null;
  const displayName =
    ensName || (handle ? `@${handle}` : shortAddress(input.address));

  return {
    address: input.address,
    queriedAs: input.queriedAs,
    ensName,
    displayName,
    farcaster: handle,
    twitter: input.twitter?.replace(/^@/, "") || null,
    pfpUrl: input.pfpUrl,
    profileUrl: `https://poidh.xyz/account/${input.address}`,
    created,
    funded,
    claims,
    won,
    pending,
    notSelected,
    canceledClaims,
    comments,
    openCreated,
    ethInWei,
    ethEarnedWei,
    ethInCanceledWei,
    winsMissingAmount,
    nonEthWins,
    chains,
    bounties,
    claimRows,
    busiestMonth,
    favoriteChain,
    biggestIn,
    biggestWin,
    outsideYear: outside > 0,
    empty: created === 0 && funded === 0 && claims === 0,
  };
}

export function chainLine(wrap: Wrap): string {
  const active = CHAIN_ORDER.filter((key) => {
    const chain = wrap.chains[key];
    return chain.created + chain.funded + chain.claims > 0;
  }).map((key) => CHAIN_LABEL[key]);
  if (active.length === 0) return "Ethereum, Arbitrum, and Base";
  if (active.length === 1) return active[0];
  if (active.length === 2) return `${active[0]} and ${active[1]}`;
  return `${active[0]}, ${active[1]}, and ${active[2]}`;
}
