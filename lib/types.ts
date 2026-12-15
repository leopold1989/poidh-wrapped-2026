import type { ChainKey } from "./chains";

export type BountyRecord = {
  id: number;
  chain: ChainKey;
  title: string;
  url: string;
  status: string;
  statusLabel: string;
  createdAt: number | null;
  created: boolean;
  funded: boolean;
  contributionWei: bigint;
  bountyWei: bigint;
  currency: string;
  dataUrl: string;
};

export type ClaimRecord = {
  id: number;
  chain: ChainKey;
  title: string;
  url: string;
  bountyId: number;
  bountyTitle: string;
  dataUrl: string;
  status: string;
  createdAt: number | null;
};

export type NormalizedAccount = {
  bounties: BountyRecord[];
  claims: ClaimRecord[];
  commentTimes: Array<number | null>;
  skipped: number;
};

export type Prize = {
  wei: bigint;
  currency: string;
};

export type ChainTotals = {
  created: number;
  funded: number;
  claims: number;
  won: number;
  ethInWei: bigint;
  ethEarnedWei: bigint;
};

export type Highlight = {
  title: string;
  url: string;
  wei: bigint;
};

export type Wrap = {
  address: `0x${string}`;
  queriedAs: string;
  ensName: string | null;
  displayName: string;
  farcaster: string | null;
  twitter: string | null;
  pfpUrl: string | null;
  profileUrl: string;
  created: number;
  funded: number;
  claims: number;
  won: number;
  pending: number;
  notSelected: number;
  canceledClaims: number;
  comments: number;
  openCreated: number;
  ethInWei: bigint;
  ethEarnedWei: bigint;
  ethInCanceledWei: bigint;
  winsMissingAmount: number;
  nonEthWins: number;
  chains: Record<ChainKey, ChainTotals>;
  bounties: BountyRecord[];
  claimRows: Array<
    ClaimRecord & {
      earnedWei: bigint | null;
    }
  >;
  busiestMonth: { label: string; count: number } | null;
  favoriteChain: ChainKey | null;
  biggestIn: Highlight | null;
  biggestWin: Highlight | null;
  outsideYear: boolean;
  empty: boolean;
};

export type WrapResult =
  | { ok: true; wrap: Wrap }
  | { ok: false; code: "invalid" | "ens" | "upstream"; message: string };
