"use client";

import { useState } from "react";
import type { CardImage } from "@/components/useCardImages";

export function ShareBar({
  address,
  name,
  summary,
  landscape,
  story,
}: {
  address: string;
  name: string;
  summary: string;
  landscape: CardImage | null;
  story: CardImage | null;
}) {
  const [note, setNote] = useState<string | null>(null);
  const stem = `poidh-wrapped-2026-${address.slice(2, 8).toLowerCase()}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNote("Link copied.");
    } catch {
      setNote(window.location.href);
    }
  }

  async function shareCard() {
    if (!landscape) return;
    setNote(null);
    const file = new File([landscape.blob], `${stem}.png`, { type: "image/png" });
    try {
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
    download(landscape, `${stem}-landscape.png`);
  }

  return (
    <div className="sharebar">
      <button className="button" type="button" onClick={shareCard} disabled={!landscape}>
        Share card
      </button>
      <a
        className="button ghost"
        href={landscape?.url}
        download={`${stem}-landscape.png`}
        aria-disabled={landscape ? undefined : true}
        onClick={(event) => {
          if (!landscape) event.preventDefault();
        }}
      >
        Download 1200×630
      </a>
      <a
        className="button ghost"
        href={story?.url}
        download={`${stem}-story.png`}
        aria-disabled={story ? undefined : true}
        onClick={(event) => {
          if (!story) event.preventDefault();
        }}
      >
        Download story
      </a>
      <button className="button ghost" type="button" onClick={copyLink}>
        Copy link
      </button>
      {note ? <p className="share-note">{note}</p> : null}
    </div>
  );
}

function download(image: CardImage, filename: string) {
  const link = document.createElement("a");
  link.href = image.url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
