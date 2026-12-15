import { AppLink } from "@/components/AppLink";
import { BOUNTY_LABEL, BOUNTY_URL, REPO_URL, withBase } from "@/lib/constants";

export function SiteHeader() {
  return (
    <header className="top">
      <AppLink className="brand" href={withBase("/")}>
        <span className="mark">p</span>
        poidh wrapped
      </AppLink>
      <nav className="top-nav">
        <a href={BOUNTY_URL} target="_blank" rel="noreferrer">
          {BOUNTY_LABEL}
        </a>
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          Source
        </a>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="foot">
      <p>
        Read-only. No wallet connection, no signature, and no way to move funds. Built for{" "}
        <a href={BOUNTY_URL} target="_blank" rel="noreferrer">
          {BOUNTY_LABEL}
        </a>
        . Code on{" "}
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          GitHub
        </a>
        .
      </p>
    </footer>
  );
}
