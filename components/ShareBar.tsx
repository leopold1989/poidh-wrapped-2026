"use client";

import { useState } from "react";

export function ShareBar({
  address,
  name,
  summary,
}: {
  address: string;
  name: string;
  summary: string;
}) {
  const [note, setNote] = useState<string | null>(null);
  const landscape = `/card/${address}/landscape?download=1`;
  const story = `/card/${address}/story?download=1`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNote("Link copied.");
    } catch {
      setNote(window.location.href);
    }
  }

  async function shareCard() {
    setNote(null);
    try {
      const response = await fetch(`/card/${address}/landscape`);
      if (!response.ok) throw new Error("card");
      const blob = await response.blob();
      const file = new File([blob], `poidh-wrapped-2026-${address.slice(2, 8).toLowerCase()}.png`, {
        type: "image/png",
      });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${name} · poidh Wrapped 2026`,
          text: summary,
        });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    window.location.assign(landscape);
  }

  return (
    <div className="sharebar">
      <button className="button" type="button" onClick={shareCard}>
        Share card
      </button>
      <a className="button ghost" href={landscape}>
        Download 1200×630
      </a>
      <a className="button ghost" href={story}>
        Download story
      </a>
      <button className="button ghost" type="button" onClick={copyLink}>
        Copy link
      </button>
      {note ? <p className="share-note">{note}</p> : null}
    </div>
  );
}
