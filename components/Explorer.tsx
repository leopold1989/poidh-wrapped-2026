"use client";

import { useEffect, useState } from "react";
import { Home } from "@/components/Home";
import { SearchForm } from "@/components/SearchForm";
import { WrapReport } from "@/components/WrapReport";
import { parseRoute, type Route } from "@/lib/route";
import { getWrap } from "@/lib/wrap";
import type { WrapResult } from "@/lib/types";

export function Explorer() {
  const [route, setRoute] = useState<Route | null>(null);

  useEffect(() => {
    const sync = () => setRoute(parseRoute(window.location.pathname, window.location.search));
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("app-navigate", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("app-navigate", sync);
    };
  }, []);

  if (route?.kind === "wrap") return <WrapScreen key={route.query} query={route.query} />;
  return <Home />;
}

function WrapScreen({ query }: { query: string }) {
  const [result, setResult] = useState<WrapResult | null>(null);

  useEffect(() => {
    let alive = true;
    setResult(null);
    getWrap(query).then((next) => {
      if (alive) setResult(next);
    });
    return () => {
      alive = false;
    };
  }, [query]);

  if (!result) {
    return (
      <main className="hero">
        <p className="kicker">Looking up 2026</p>
        <h1>Reading the public feed</h1>
        <p className="lead">
          Fetching poidh&apos;s account JSON for {query}. Counts stay blank until that response arrives.
        </p>
      </main>
    );
  }

  if (!result.ok) {
    return (
      <main className="hero">
        <p className="kicker">Lookup</p>
        <h1>{result.code === "upstream" ? "Feed unavailable" : "Try that again"}</h1>
        <p className="lead">{result.message}</p>
        <SearchForm initial={query} />
      </main>
    );
  }

  return <WrapReport wrap={result.wrap} />;
}
