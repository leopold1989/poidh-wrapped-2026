import { withBase } from "./constants";

export function navigate(path: string) {
  const url = withBase(path);
  if (window.location.pathname !== url) {
    window.history.pushState(null, "", url);
  }
  window.dispatchEvent(new Event("app-navigate"));
}
