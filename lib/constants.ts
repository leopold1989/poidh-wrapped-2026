export const BOUNTY_URL = "https://poidh.xyz/base/bounty/1592";
export const BOUNTY_LABEL = "poidh bounty #1592";
export const REPO_URL = "https://github.com/leopold1989/poidh-wrapped-2026";
export const PAGES_URL = "https://leopold1989.github.io/poidh-wrapped-2026/";
export const BASE_PATH = "/poidh-wrapped-2026";
export const POIDH_ORIGIN = "https://poidh.xyz";
export const YEAR = 2026;

export function withBase(path: string): string {
  const base = BASE_PATH.replace(/\/$/, "");
  if (path === "/" || path === "") return `${base}/`;
  const [bare, query] = path.split("?");
  const suffix = bare.startsWith("/") ? bare : `/${bare}`;
  const slashed = suffix.endsWith("/") ? suffix : `${suffix}/`;
  return `${base}${slashed}${query ? `?${query}` : ""}`;
}
