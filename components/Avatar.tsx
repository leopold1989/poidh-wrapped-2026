"use client";

import { useState } from "react";

export function Avatar({ src, name }: { src: string | null; name: string }) {
  const [failed, setFailed] = useState(false);
  const letter = (name.replace("@", "").slice(0, 1) || "p").toUpperCase();
  if (!src || failed) {
    return <span className="avatar fallback">{letter}</span>;
  }
  return (
    // Profile images are remote and decorative next to the name.
    // eslint-disable-next-line @next/next/no-img-element
    <img className="avatar" src={src} alt="" onError={() => setFailed(true)} />
  );
}
