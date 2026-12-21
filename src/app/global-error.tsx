"use client";

import { useEffect } from "react";
import { isChunkError, reloadOnce } from "@/lib/reload";

export default function GlobalError({ error }: { error: Error }) {
  useEffect(() => {
    if (isChunkError(error)) reloadOnce();
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#faf4e8", color: "#231710", fontFamily: "Georgia, serif", textAlign: "center" }}>
        <div style={{ padding: 24 }}>
          <div style={{ fontSize: 56 }}>⛄</div>
          <h1 style={{ fontSize: 28, margin: "12px 0 8px" }}>Something slipped on the ice</h1>
          <p style={{ margin: 0, color: "#6f5a4a" }}>Your watchlist and diary are safe.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ marginTop: 20, padding: "12px 22px", borderRadius: 999, border: "1.5px solid #231710", background: "#b8283a", color: "#fffcf5", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
          >
            Reload the page
          </button>
        </div>
      </body>
    </html>
  );
}
