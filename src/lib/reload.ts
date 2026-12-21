const KEY = "cmc-reloaded-at";

/** True for the errors a browser throws when a script from an older deploy no longer exists. */
export function isChunkError(err: unknown): boolean {
  const text = err instanceof Error ? `${err.name} ${err.message}` : String(err ?? "");
  return /ChunkLoadError|Loading chunk|Loading CSS chunk|Failed to fetch dynamically imported module|importing a module script failed/i.test(text);
}

/** Reloads the page, at most once every 30 seconds, so a broken deploy never loops. */
export function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < 30_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // sessionStorage unavailable: still reload.
  }
  window.location.reload();
  return true;
}
