"use client";

import { Avatar } from "@/components/Avatar";
import { SearchForm } from "@/components/SearchForm";
import { ShareBar } from "@/components/ShareBar";
import { useCardImages } from "@/components/useCardImages";
import { CHAIN_LABEL, CHAIN_ORDER } from "@/lib/chains";
import { BOUNTY_URL } from "@/lib/constants";
import { formatEth, shortAddress } from "@/lib/format";
import { chainLine } from "@/lib/summarize";
import { formatDate } from "@/lib/time";
import type { Wrap } from "@/lib/types";

function tone(status: string): string {
  if (status === "won" || status === "in_progress") return "tone-win";
  if (status === "completed") return "tone-done";
  if (status === "pending") return "tone-wait";
  return "tone-muted";
}

export function WrapReport({ wrap }: { wrap: Wrap }) {
  const winRate = wrap.claims > 0 ? Math.round((wrap.won / wrap.claims) * 100) : null;
  const cards = useCardImages(wrap);
  const summary = `${wrap.displayName} on poidh in 2026: ${wrap.created} created, ${wrap.funded} funded, ${wrap.claims} claims, ${wrap.won} won, ${formatEth(wrap.ethInWei)} ETH in, ${formatEth(wrap.ethEarnedWei)} ETH earned.`;

  return (
    <main className="report">
      <p className="kicker">poidh wrapped · 2026</p>
      <div className="identity">
        <Avatar src={wrap.pfpUrl} name={wrap.displayName} />
        <div>
          <h1>{wrap.displayName}</h1>
          <p className="identity-meta">
            <span className="mono">{shortAddress(wrap.address)}</span>
            <a href={wrap.profileUrl} target="_blank" rel="noreferrer">
              poidh profile
            </a>
            {wrap.farcaster ? <span>@{wrap.farcaster}</span> : null}
            {wrap.twitter ? <span>@{wrap.twitter}</span> : null}
          </p>
          <p className="full-address">{wrap.address}</p>
        </div>
      </div>

      {wrap.empty ? (
        <section className="quiet">
          <h2>A quiet year.</h2>
          <p>
            This wallet has no poidh bounties created, bounties funded, or claims on Ethereum,
            Arbitrum, or Base in 2026.
            {wrap.comments > 0
              ? ` It did leave ${wrap.comments} comment${wrap.comments === 1 ? "" : "s"}.`
              : ""}
          </p>
          {wrap.outsideYear ? (
            <p>There is older poidh history, or activity on a retired network such as Degen Chain. This wrap counts 2026 on the three live chains only.</p>
          ) : (
            <p>The public account feed knows this address and recorded nothing for the year.</p>
          )}
        </section>
      ) : null}

      {wrap.outsideYear && !wrap.empty ? (
        <p className="aside">
          Some history sits outside this wrap: a different year, or a retired network such as Degen
          Chain. Totals below are 2026 on Ethereum, Arbitrum, and Base.
        </p>
      ) : null}

      <section className="stat-grid" aria-label="2026 totals">
        <a className="stat" href="#bounties">
          <b>{wrap.created}</b>
          <span>Bounties created</span>
        </a>
        <a className="stat" href="#bounties">
          <b>{wrap.funded}</b>
          <span>Bounties funded</span>
        </a>
        <a className="stat" href="#claims">
          <b>{wrap.claims}</b>
          <span>Claims submitted</span>
        </a>
        <a className="stat" href="#claims">
          <b>{wrap.won}</b>
          <span>Claims won</span>
        </a>
        <div className="stat accent">
          <b>{formatEth(wrap.ethInWei)}</b>
          <span>ETH put in</span>
        </div>
        <div className="stat accent">
          <b>{formatEth(wrap.ethEarnedWei)}</b>
          <span>ETH earned</span>
        </div>
      </section>

      {wrap.ethInCanceledWei > 0n ? (
        <p className="aside">
          ETH put in includes {formatEth(wrap.ethInCanceledWei)} ETH on bounties that were later
          canceled. Canceled bounties can be refunded from the contract.
        </p>
      ) : null}
      <ShareBar
        address={wrap.address}
        name={wrap.displayName}
        summary={summary}
        landscape={cards.landscape}
        story={cards.story}
      />
      {cards.error ? <p className="aside">{cards.error}</p> : null}

      {wrap.winsMissingAmount > 0 || wrap.nonEthWins > 0 ? (
        <p className="aside">
          {wrap.winsMissingAmount > 0
            ? `${wrap.winsMissingAmount} winning claim${wrap.winsMissingAmount === 1 ? "" : "s"} could not load a bounty amount, so that ETH is missing from the earned total. `
            : ""}
          {wrap.nonEthWins > 0
            ? `${wrap.nonEthWins} win${wrap.nonEthWins === 1 ? "" : "s"} paid a token other than ETH and ${wrap.nonEthWins === 1 ? "is" : "are"} not included in ETH earned.`
            : ""}
        </p>
      ) : null}

      <section className="chain-grid" aria-label="Chains">
        {CHAIN_ORDER.map((key) => {
          const chain = wrap.chains[key];
          const active = chain.created + chain.funded + chain.claims > 0;
          return (
            <article className={active ? "panel" : "panel dim"} key={key}>
              <h2>{CHAIN_LABEL[key]}</h2>
              <p>
                {chain.created} created · {chain.funded} funded · {chain.claims} claims · {chain.won}{" "}
                won
              </p>
              <p className="panel-eth">
                {formatEth(chain.ethInWei)} in · {formatEth(chain.ethEarnedWei)} earned
              </p>
            </article>
          );
        })}
      </section>

      {!wrap.empty ? (
        <section className="moments">
          {wrap.busiestMonth ? (
            <article>
              <h2>Busiest month</h2>
              <p>
                {wrap.busiestMonth.label}, with {wrap.busiestMonth.count}{" "}
                {wrap.busiestMonth.count === 1 ? "move" : "moves"}.
              </p>
            </article>
          ) : null}
          {wrap.favoriteChain ? (
            <article>
              <h2>Home chain</h2>
              <p>{CHAIN_LABEL[wrap.favoriteChain]} saw the most of this wallet.</p>
            </article>
          ) : null}
          {wrap.biggestIn ? (
            <article>
              <h2>Largest amount in</h2>
              <p>
                {formatEth(wrap.biggestIn.wei)} ETH on{" "}
                <a href={wrap.biggestIn.url} target="_blank" rel="noreferrer">
                  {wrap.biggestIn.title}
                </a>
                .
              </p>
            </article>
          ) : null}
          {wrap.biggestWin ? (
            <article>
              <h2>Best win</h2>
              <p>
                {formatEth(wrap.biggestWin.wei)} ETH for{" "}
                <a href={wrap.biggestWin.url} target="_blank" rel="noreferrer">
                  {wrap.biggestWin.title}
                </a>
                .
              </p>
            </article>
          ) : null}
          {winRate !== null ? (
            <article>
              <h2>Win rate</h2>
              <p>
                {winRate}% of claims won
                {wrap.pending > 0 ? `, with ${wrap.pending} still pending` : ""}.
              </p>
            </article>
          ) : null}
          {wrap.openCreated > 0 ? (
            <article>
              <h2>Still open</h2>
              <p>
                {wrap.openCreated} {wrap.openCreated === 1 ? "bounty" : "bounties"} this wallet
                created in 2026 {wrap.openCreated === 1 ? "is" : "are"} still in progress.
              </p>
            </article>
          ) : null}
        </section>
      ) : null}

      <section className="previews">
        <figure>
          <figcaption>X and Farcaster, 1200×630</figcaption>
          {cards.landscape ? (
            // The PNG is drawn in the browser from this wallet's totals.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cards.landscape.url}
              width={1200}
              height={630}
              alt={`Share card for ${wrap.displayName}, 1200 by 630 pixels`}
            />
          ) : (
            <p className="preview-pending">Drawing the 1200×630 card.</p>
          )}
        </figure>
        <figure className="story-frame">
          <figcaption>Story card, 1080×1920</figcaption>
          {cards.story ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cards.story.url}
              width={1080}
              height={1920}
              alt={`Story card for ${wrap.displayName}, 1080 by 1920 pixels`}
            />
          ) : (
            <p className="preview-pending">Drawing the 1080×1920 card.</p>
          )}
        </figure>
      </section>

      <section id="bounties" className="ledger">
        <div className="section-head">
          <h2>Bounties</h2>
          <p>
            {wrap.bounties.length === 0
              ? "None in 2026."
              : `${wrap.bounties.length} on ${chainLine(wrap)}. Funded includes bounties this wallet created.`}
          </p>
        </div>
        <ul className="rows">
          {wrap.bounties.map((bounty) => (
            <li className="row" key={`${bounty.chain}-${bounty.id}`}>
              <div className="row-meta">
                <time dateTime={new Date(bounty.createdAt! * 1000).toISOString()}>
                  {formatDate(bounty.createdAt!)}
                </time>
                <span>{CHAIN_LABEL[bounty.chain]}</span>
              </div>
              <div>
                <a href={bounty.url} target="_blank" rel="noreferrer">
                  {bounty.title}
                </a>
                <p className="row-sub">
                  <span className={tone(bounty.status)}>{bounty.statusLabel}</span>
                  {bounty.created ? <span>created</span> : null}
                  {bounty.funded ? <span>funded</span> : null}
                </p>
              </div>
              <div className="row-eth">
                {bounty.currency === "eth" ? `${formatEth(bounty.contributionWei)} ETH` : bounty.currency}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="claims" className="ledger">
        <div className="section-head">
          <h2>Claims</h2>
          <p>
            {wrap.claimRows.length === 0
              ? "None in 2026."
              : `${wrap.won} won, ${wrap.pending} pending, ${wrap.notSelected} not selected${wrap.canceledClaims ? `, ${wrap.canceledClaims} on canceled bounties` : ""}.`}
          </p>
        </div>
        <ul className="rows">
          {wrap.claimRows.map((claim) => (
            <li className="row" key={`${claim.chain}-${claim.id}`}>
              <div className="row-meta">
                <time dateTime={new Date(claim.createdAt! * 1000).toISOString()}>
                  {formatDate(claim.createdAt!)}
                </time>
                <span>{CHAIN_LABEL[claim.chain]}</span>
              </div>
              <div>
                <a href={claim.url} target="_blank" rel="noreferrer">
                  {claim.title}
                </a>
                <p className="row-sub">
                  <span className={tone(claim.status)}>{claim.status.replaceAll("_", " ")}</span>
                  <span>on {claim.bountyTitle}</span>
                </p>
              </div>
              <div className="row-eth">
                {claim.earnedWei !== null ? `${formatEth(claim.earnedWei)} ETH` : "-"}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="method">
        <h2>How this is counted</h2>
        <p>
          Activity comes from the public account feed at{" "}
          <a href={wrap.profileUrl + "/data"} target="_blank" rel="noreferrer">
            poidh.xyz/account/{shortAddress(wrap.address)}/data
          </a>
          , the same JSON poidh publishes for every wallet. Winning amounts that are not already on
          that feed are read from the bounty&apos;s <code>/data</code> endpoint. The window is 1 Jan
          2026 through 31 Dec 2026 UTC. Ethereum mainnet, Arbitrum, and Base are included. Degen
          Chain is not.
        </p>
        <p>
          Bounties created are ones this wallet opened. Bounties funded are ones it put ETH into,
          including its own. ETH put in is the sum of those contribution amounts. ETH earned is the
          full bounty amount on claims marked won, which is the figure poidh shows on a profile.
          The v3 contracts then take a 2.5% fee, so a wallet can withdraw 97.5% of ETH earned.
        </p>
        <p>
          A bounty is placed in 2026 by its creation time. The feed does not include a separate
          timestamp for each contribution, so ETH added in 2026 to a bounty opened earlier is not
          included. ENS names are resolved on Ethereum mainnet through public RPCs, with no API key.
        </p>
        <p>
          <a href={BOUNTY_URL} target="_blank" rel="noreferrer">
            This app is the submission for poidh bounty #1592.
          </a>
        </p>
      </section>

      <SearchForm initial={wrap.queriedAs} compact />
    </main>
  );
}
