"use client";
import { useEffect, useRef } from "react";

/**
 * Records a "view" once per browser session and a "read" when the reader
 * reaches ~85% of the article or stays 45 seconds, whichever comes first.
 */
export function ViewTracker({ postId, targetId = "article-body" }: { postId: string; targetId?: string }) {
  const readSent = useRef(false);

  useEffect(() => {
    const viewKey = `viewed:${postId}`;
    const readKey = `read:${postId}`;
    const send = (type: "view" | "read") =>
      fetch(`/api/post/${postId}/view`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
        keepalive: true,
      }).catch(() => {});

    try {
      if (!sessionStorage.getItem(viewKey)) {
        sessionStorage.setItem(viewKey, "1");
        send("view");
      }
      if (sessionStorage.getItem(readKey)) readSent.current = true;
    } catch {
      send("view");
    }

    const markRead = () => {
      if (readSent.current) return;
      readSent.current = true;
      try {
        sessionStorage.setItem(readKey, "1");
      } catch {}
      send("read");
      cleanup();
    };

    const onScroll = () => {
      const el = document.getElementById(targetId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const progress = (window.innerHeight - rect.top) / Math.max(rect.height, 1);
      if (progress >= 0.85) markRead();
    };
    const timer = setTimeout(markRead, 45_000);
    window.addEventListener("scroll", onScroll, { passive: true });
    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
    onScroll();
    return cleanup;
  }, [postId, targetId]);

  return null;
}

export default ViewTracker;
