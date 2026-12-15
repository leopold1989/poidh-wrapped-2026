"use client";

import type { MouseEvent, ReactNode } from "react";

export function AppLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const next = new URL(href, window.location.href);
    const same =
      next.pathname === window.location.pathname && next.search === window.location.search;
    if (!same) window.history.pushState(null, "", `${next.pathname}${next.search}${next.hash}`);
    window.dispatchEvent(new Event("app-navigate"));
  }

  return (
    <a className={className} href={href} onClick={onClick}>
      {children}
    </a>
  );
}
