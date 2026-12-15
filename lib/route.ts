import { BASE_PATH } from "./constants";

export type Route = { kind: "home" } | { kind: "wrap"; query: string };

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parseRoute(pathname: string, search = "", base = BASE_PATH): Route {
  let path = pathname || "/";
  if (base && (path === base || path.startsWith(`${base}/`))) {
    path = path.slice(base.length) || "/";
  }
  if (!path.startsWith("/")) path = `/${path}`;
  path = path.replace(/\/+$/, "") || "/";

  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const q = params.get("q")?.trim() ?? "";

  if (path === "/wrap") {
    return q ? { kind: "wrap", query: q } : { kind: "home" };
  }
  if (path.startsWith("/wrap/")) {
    const query = decode(path.slice("/wrap/".length)).trim();
    if (query) return { kind: "wrap", query };
  }
  if (q && path === "/") return { kind: "wrap", query: q };
  return { kind: "home" };
}
