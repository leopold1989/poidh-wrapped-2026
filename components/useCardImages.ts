"use client";

import { useEffect, useState } from "react";
import { canvasToPng, paintCard, readFonts } from "@/lib/draw-card";
import type { Wrap } from "@/lib/types";

export type CardImage = { url: string; blob: Blob };

function family(name: string): string {
  return `"${name.replace(/"/g, "")}"`;
}

export function useCardImages(wrap: Wrap): {
  landscape: CardImage | null;
  story: CardImage | null;
  error: string | null;
} {
  const [images, setImages] = useState<{ landscape: CardImage; story: CardImage } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const created: string[] = [];
    setImages(null);
    setError(null);

    (async () => {
      await document.fonts.ready;
      const fonts = readFonts();
      await Promise.all([
        document.fonts.load(`400 96px ${family(fonts.display)}`),
        document.fonts.load(`400 22px ${family(fonts.sans)}`),
        document.fonts.load(`700 20px ${family(fonts.sans)}`),
      ]);
      const landscapeCanvas = document.createElement("canvas");
      const storyCanvas = document.createElement("canvas");
      paintCard(landscapeCanvas, wrap, "landscape", fonts);
      paintCard(storyCanvas, wrap, "story", fonts);
      const landscapeBlob = await canvasToPng(landscapeCanvas);
      const storyBlob = await canvasToPng(storyCanvas);
      const landscape = { url: URL.createObjectURL(landscapeBlob), blob: landscapeBlob };
      const story = { url: URL.createObjectURL(storyBlob), blob: storyBlob };
      created.push(landscape.url, story.url);
      if (!alive) {
        URL.revokeObjectURL(landscape.url);
        URL.revokeObjectURL(story.url);
        return;
      }
      setImages({ landscape, story });
    })().catch(() => {
      if (alive) setError("The share card could not be drawn in this browser.");
    });

    return () => {
      alive = false;
      for (const url of created) URL.revokeObjectURL(url);
    };
  }, [wrap]);

  return {
    landscape: images?.landscape ?? null,
    story: images?.story ?? null,
    error,
  };
}
