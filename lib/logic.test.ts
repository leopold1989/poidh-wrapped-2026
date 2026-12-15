import assert from "node:assert/strict";
import test from "node:test";
import { formatEth, parseWei } from "./format";
import { bountyDataUrl } from "./chains";
import { cardPixelSize } from "./draw-card";
import { normalizeAccount } from "./poidh";
import { parseRoute } from "./route";
import { buildWrap } from "./summarize";
import { withBase } from "./constants";
import { inYear, toUnix, YEAR_END, YEAR_START } from "./time";
import type { NormalizedAccount } from "./types";

test("2026 window and timestamps", () => {
  assert.equal(inYear(YEAR_START), true);
  assert.equal(inYear(YEAR_END), false);
  assert.equal(inYear(YEAR_START - 1), false);
  assert.equal(toUnix("1797216985"), 1_797_216_985);
  assert.equal(
    toUnix("2026-12-13T21:58:43.599Z"),
    Math.floor(Date.parse("2026-12-13T21:58:43.599Z") / 1000),
  );
  assert.equal(toUnix("nope"), null);
});

test("format eth amounts", () => {
  assert.equal(formatEth(0n), "0");
  assert.equal(formatEth(10n ** 18n), "1");
  assert.equal(formatEth(10n ** 17n), "0.1");
  assert.equal(formatEth(2_200_000_000_000_000n), "0.0022");
  assert.equal(formatEth(1_500_000_000_000_000n), "0.0015");
  assert.equal(parseWei("1500000000000000"), 1_500_000_000_000_000n);
  assert.equal(parseWei("1.5"), 0n);
});

test("counts 2026 activity and ignores other years and chains", () => {
  const account: NormalizedAccount = {
    skipped: 1,
    commentTimes: [YEAR_START + 10, YEAR_START - 50],
    bounties: [
      {
        id: 1,
        chain: "base",
        title: "Opened",
        url: "https://poidh.xyz/base/bounty/1",
        status: "in_progress",
        statusLabel: "in progress",
        createdAt: YEAR_START + 100,
        created: true,
        funded: true,
        contributionWei: 2_000_000_000_000_000n,
        bountyWei: 2_000_000_000_000_000n,
        currency: "eth",
        dataUrl: bountyDataUrl("base", 1),
      },
      {
        id: 2,
        chain: "mainnet",
        title: "Funded",
        url: "https://poidh.xyz/mainnet/bounty/2",
        status: "canceled",
        statusLabel: "canceled",
        createdAt: YEAR_START + 200,
        created: false,
        funded: true,
        contributionWei: 1_000_000_000_000_000_000n,
        bountyWei: 5_000_000_000_000_000_000n,
        currency: "eth",
        dataUrl: bountyDataUrl("mainnet", 2),
      },
      {
        id: 3,
        chain: "arbitrum",
        title: "Last year",
        url: "https://poidh.xyz/arbitrum/bounty/3",
        status: "completed",
        statusLabel: "completed",
        createdAt: YEAR_START - 10,
        created: true,
        funded: true,
        contributionWei: 9n,
        bountyWei: 9n,
        currency: "eth",
        dataUrl: bountyDataUrl("arbitrum", 3),
      },
    ],
    claims: [
      {
        id: 10,
        chain: "base",
        title: "Won it",
        url: "https://poidh.xyz/base/bounty/8",
        bountyId: 8,
        bountyTitle: "Pic",
        dataUrl: bountyDataUrl("base", 8),
        status: "won",
        createdAt: YEAR_START + 300,
      },
      {
        id: 11,
        chain: "base",
        title: "Lost it",
        url: "https://poidh.xyz/base/bounty/8",
        bountyId: 8,
        bountyTitle: "Pic",
        dataUrl: bountyDataUrl("base", 8),
        status: "not_selected",
        createdAt: YEAR_START + 400,
      },
    ],
  };

  const prizes = new Map([
    [bountyDataUrl("base", 8), { wei: 2_200_000_000_000_000n, currency: "eth" }],
  ]);
  const wrap = buildWrap({
    address: "0x0000000000000000000000000000000000000001",
    queriedAs: "0x0000000000000000000000000000000000000001",
    ensName: "vitalik.eth",
    profileName: null,
    farcaster: null,
    twitter: null,
    pfpUrl: null,
    account,
    prizes,
  });

  assert.equal(wrap.displayName, "vitalik.eth");
  assert.equal(wrap.created, 1);
  assert.equal(wrap.funded, 2);
  assert.equal(wrap.claims, 2);
  assert.equal(wrap.won, 1);
  assert.equal(wrap.notSelected, 1);
  assert.equal(wrap.comments, 1);
  assert.equal(wrap.openCreated, 1);
  assert.equal(wrap.ethInWei, 1_002_000_000_000_000_000n);
  assert.equal(wrap.ethInCanceledWei, 1_000_000_000_000_000_000n);
  assert.equal(wrap.ethEarnedWei, 2_200_000_000_000_000n);
  assert.equal(wrap.chains.base.created, 1);
  assert.equal(wrap.chains.mainnet.funded, 1);
  assert.equal(wrap.chains.arbitrum.created, 0);
  assert.equal(wrap.outsideYear, true);
  assert.equal(wrap.empty, false);
  assert.equal(wrap.biggestWin?.title, "Won it");
  assert.equal(wrap.favoriteChain, "base");
});

test("empty wallet and missing prize", () => {
  const wrap = buildWrap({
    address: "0x0000000000000000000000000000000000000001",
    queriedAs: "quiet.eth",
    ensName: "quiet.eth",
    profileName: null,
    farcaster: null,
    twitter: null,
    pfpUrl: null,
    account: { bounties: [], claims: [], commentTimes: [], skipped: 0 },
    prizes: new Map(),
  });
  assert.equal(wrap.empty, true);
  assert.equal(wrap.displayName, "quiet.eth");
  assert.equal(wrap.outsideYear, false);

  const missing = buildWrap({
    address: "0x0000000000000000000000000000000000000002",
    queriedAs: "0x0000000000000000000000000000000000000002",
    ensName: null,
    profileName: null,
    farcaster: "retro",
    twitter: null,
    pfpUrl: null,
    account: {
      skipped: 0,
      commentTimes: [],
      bounties: [],
      claims: [
        {
          id: 1,
          chain: "base",
          title: "Proof",
          url: "https://poidh.xyz/base/bounty/4",
          bountyId: 4,
          bountyTitle: "Bounty",
          dataUrl: bountyDataUrl("base", 4),
          status: "won",
          createdAt: YEAR_START + 5,
        },
      ],
    },
    prizes: new Map([[bountyDataUrl("base", 4), null]]),
  });
  assert.equal(missing.displayName, "@retro");
  assert.equal(missing.won, 1);
  assert.equal(missing.ethEarnedWei, 0n);
  assert.equal(missing.winsMissingAmount, 1);
});

test("normalizer keeps the three live chains", () => {
  const account = normalizeAccount({
    bounties: [
      {
        bountyId: 53,
        chain: "mainnet",
        chainId: 1,
        title: "Mainnet bounty",
        amount: "1000000000000000000",
        currency: "eth",
        status: "completed",
        statusLabel: "completed",
        createdAt: "1789763783",
        url: "https://poidh.xyz/mainnet/bounty/53",
        relationship: {
          createdByProfile: false,
          fundedByProfile: true,
          contributionAmount: "1000000000000000000",
        },
      },
      {
        bountyId: 9,
        chain: "degen",
        chainId: 666666666,
        title: "Retired",
        amount: "1",
        currency: "degen",
        createdAt: "1789763783",
        relationship: { createdByProfile: true, fundedByProfile: true, contributionAmount: "1" },
      },
    ],
    claims: [
      {
        claimId: 8525,
        chain: "base",
        chainId: 8453,
        title: "Fog",
        claimStatus: "won",
        createdAt: "1791234075",
        bounty: {
          bountyId: 1452,
          chain: "base",
          chainId: 8453,
          title: "Outside",
          url: "https://poidh.xyz/base/bounty/1452",
        },
      },
    ],
    comments: [{ createdAt: "2026-12-13T21:58:43.599Z" }],
  });
  assert.equal(account.bounties.length, 1);
  assert.equal(account.bounties[0]?.contributionWei, 10n ** 18n);
  assert.equal(account.claims.length, 1);
  assert.equal(account.claims[0]?.dataUrl, "https://poidh.xyz/base/bounty/1452/data");
  assert.equal(account.skipped, 1);
  assert.equal(account.commentTimes[0]! > YEAR_START, true);
});

test("pages routes keep the project base path", () => {
  assert.equal(withBase("/"), "/poidh-wrapped-2026/");
  assert.equal(withBase("/wrap/vitalik.eth"), "/poidh-wrapped-2026/wrap/vitalik.eth/");
  assert.deepEqual(parseRoute("/poidh-wrapped-2026/"), { kind: "home" });
  assert.deepEqual(parseRoute("/poidh-wrapped-2026/wrap/vitalik.eth"), {
    kind: "wrap",
    query: "vitalik.eth",
  });
  assert.deepEqual(parseRoute("/poidh-wrapped-2026/wrap/vitalik.eth/"), {
    kind: "wrap",
    query: "vitalik.eth",
  });
  assert.deepEqual(
    parseRoute("/poidh-wrapped-2026/wrap/0x10fc964ef70c8467cd8c53e9ed9347422adf96a8/"),
    { kind: "wrap", query: "0x10fc964ef70c8467cd8c53e9ed9347422adf96a8" },
  );
  assert.deepEqual(parseRoute("/poidh-wrapped-2026/", "?q=vitalik.eth"), {
    kind: "wrap",
    query: "vitalik.eth",
  });
  assert.deepEqual(parseRoute("/poidh-wrapped-2026/missing"), { kind: "home" });
  assert.deepEqual(cardPixelSize("landscape"), { width: 1200, height: 630 });
  assert.deepEqual(cardPixelSize("story"), { width: 1080, height: 1920 });
});
