"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#faf9f7", color: "#1a1917", margin: 0 }}>
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "2rem",
          }}
        >
          <p style={{ color: "#0f766e", letterSpacing: "0.3em", fontSize: 12, textTransform: "uppercase" }}>Fatal error</p>
          <h1 style={{ fontSize: 36, margin: "12px 0 8px" }}>Something went badly wrong</h1>
          <p style={{ color: "#5f5c57", maxWidth: 420 }}>The app could not recover from this one. Reloading usually fixes it.</p>
          {error?.digest && <p style={{ fontFamily: "monospace", fontSize: 12, color: "#8a867f" }}>Ref: {error.digest}</p>}
          <button
            onClick={() => reset()}
            style={{
              marginTop: 24,
              background: "#0f766e",
              color: "white",
              border: 0,
              borderRadius: 10,
              padding: "10px 18px",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Reload
          </button>
        </main>
      </body>
    </html>
  );
}
