# poidh Wrapped 2026

A free, read-only year in review for [poidh](https://poidh.xyz). Enter a wallet address or ENS name and see that wallet's 2026 activity on Ethereum mainnet, Arbitrum, and Base: bounties created, bounties funded, claims submitted, claims won, ETH put in, and ETH earned. Download a share card sized for X and Farcaster.

Built for [poidh bounty #1592](https://poidh.xyz/base/bounty/1592).

Source: https://github.com/leopold1989/poidh-wrapped-2026

Live site: https://leopold1989.github.io/poidh-wrapped-2026/

No wallet connection. No signatures. No API key. The page is static. Your browser reads poidh's public JSON and resolves ENS itself.

## Run it

```bash
npm install
npm test
npm run dev
```

Open http://localhost:3000/poidh-wrapped-2026/

`npm run build` writes the static site to `out/`. GitHub Actions publishes that folder to GitHub Pages.

## How the numbers are counted

The app reads poidh's public account JSON:

```text
https://poidh.xyz/account/<address>/data
```

That feed is poidh's indexed view of the on-chain bounty and claim records (see the [poidh docs](https://docs.poidh.xyz/developers/building-on-poidh.html)). It needs no API key. When a winning claim's bounty amount is not already on the account feed, the app reads:

```text
https://poidh.xyz/<chain>/bounty/<id>/data
```

Only these chains are counted:

| Chain | chain id | poidh path |
| --- | --- | --- |
| Ethereum mainnet | 1 | `/mainnet/` |
| Arbitrum | 42161 | `/arbitrum/` |
| Base | 8453 | `/base/` |

Degen Chain is retired and excluded.

The window is **1 January 2026 00:00 UTC** through **31 December 2026**, exclusive of 2027.

- **Bounties created:** bounties on the account feed with `createdByProfile` and `createdAt` in 2026.
- **Bounties funded:** bounties with `fundedByProfile` in that window, including bounties the wallet created.
- **Claims submitted:** claims with `createdAt` in 2026.
- **Claims won:** those claims whose `claimStatus` is `won`.
- **ETH put in:** sum of `relationship.contributionAmount` (wei) on ETH bounties the wallet created or funded in 2026.
- **ETH earned:** sum of the bounty `amount` for claims won in 2026. This matches the gross figure poidh shows on a profile. poidh v3 then keeps a 2.5% fee (`FEE_BPS = 250` in `PoidhV3`), so the wallet can withdraw 97.5%.

Each bounty and claim links to its page on poidh.xyz. Claims live on the bounty page; poidh does not publish a separate claim URL.

ENS names are resolved in the browser on Ethereum mainnet with public RPCs (`ethereum.publicnode.com`, `cloudflare-eth.com`, `1rpc.io/eth`, `eth.llamarpc.com`) through viem. No API key.

### Limit

The account feed dates a contribution by the **bounty's** `createdAt`, not by a separate join timestamp. ETH added in 2026 to a bounty that was opened before 2026 is not included. A bounty opened in 2026 is included with the contribution poidh currently reports.

## Share images

On a wallet page the browser draws two PNGs from that wallet's totals. Download 1200×630 for X and Farcaster, or the 1080×1920 story card. Nothing is rendered on a server.

## License

MIT. See [LICENSE](LICENSE).
