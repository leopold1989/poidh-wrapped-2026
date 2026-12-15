"use client";

import { AppLink } from "@/components/AppLink";
import { SearchForm } from "@/components/SearchForm";
import { BOUNTY_URL, withBase } from "@/lib/constants";

const EXAMPLES = [
  {
    href: withBase("/wrap/0x10fc964ef70c8467cd8c53e9ed9347422adf96a8"),
    label: "A busy 2026 wallet",
  },
  { href: withBase("/wrap/vitalik.eth"), label: "vitalik.eth" },
  {
    href: withBase("/wrap/0x0000000000000000000000000000000000000001"),
    label: "A quiet wallet",
  },
];

export function Home() {
  return (
    <main className="hero">
      <p className="kicker">Ethereum · Arbitrum · Base</p>
      <h1>
        poidh
        <br />
        wrapped
      </h1>
      <p className="lead">
        Type a wallet or ENS name. See the 2026 bounties they posted, the ones they funded, the
        claims they submitted and won, and the ETH that moved. Free, read-only, and it never asks
        for a wallet connection.
      </p>
      <SearchForm />
      <div className="chips">
        {EXAMPLES.map((example) => (
          <AppLink className="chip" key={example.href} href={example.href}>
            {example.label}
          </AppLink>
        ))}
      </div>
      <section className="grid-3">
        <article className="panel">
          <h2>Three chains</h2>
          <p>Ethereum mainnet, Arbitrum, and Base. Retired Degen Chain history stays out of the year.</p>
        </article>
        <article className="panel">
          <h2>Real records</h2>
          <p>
            Counts come from poidh&apos;s public account JSON, the feed indexed from the contracts.
            No sample wallets, no made-up totals.
          </p>
        </article>
        <article className="panel">
          <h2>A card to post</h2>
          <p>Download a 1200×630 image for X and Farcaster, or a tall story card, and share the link.</p>
        </article>
      </section>
      <section className="method">
        <h2>What the year includes</h2>
        <p>
          1 January 2026 through 31 December 2026, UTC. Bounties created, bounties funded, claims
          submitted, claims won, ETH put in, and ETH earned. Every bounty and claim links back to
          poidh.xyz. A wallet with nothing in 2026 gets a quiet-year card instead of an error.
        </p>
        <p>
          <a href={BOUNTY_URL} target="_blank" rel="noreferrer">
            Built for poidh bounty #1592
          </a>
          .
        </p>
      </section>
    </main>
  );
}
