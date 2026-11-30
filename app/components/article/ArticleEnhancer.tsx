"use client";
import { useEffect, useState, useCallback } from "react";
import { X, ZoomIn } from "lucide-react";

/**
 * Progressive enhancement for server-rendered article HTML:
 * - "Copy" button on every <pre> block
 * - click-to-zoom lightbox on images
 * - smooth, offset-aware anchor scrolling for in-article links
 */
export function ArticleEnhancer({ targetId }: { targetId: string }) {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  const close = useCallback(() => setLightbox(null), []);

  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const cleanups: (() => void)[] = [];

    // Copy buttons on code blocks
    root.querySelectorAll<HTMLPreElement>("pre").forEach((pre) => {
      if (pre.parentElement?.classList.contains("code-wrap")) return;
      const wrap = document.createElement("div");
      wrap.className = "code-wrap group relative";
      pre.parentNode?.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      const lang = pre.querySelector("code")?.className.match(/language-([\w-]+)/)?.[1];
      if (lang) {
        const tag = document.createElement("span");
        tag.className =
          "pointer-events-none absolute left-3 top-2 font-mono text-[10px] uppercase tracking-wider text-[#8b8b86]";
        tag.textContent = lang;
        wrap.appendChild(tag);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", "Copy code");
      btn.className =
        "absolute right-2 top-2 inline-flex h-7 items-center gap-1 rounded-md border border-white/10 bg-white/10 px-2 font-sans text-[11px] font-medium text-[#e6e6e3] opacity-0 backdrop-blur transition-opacity hover:bg-white/20 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent group-hover:opacity-100";
      btn.textContent = "Copy";
      const onClick = async () => {
        const text = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = "Copied";
        } catch {
          btn.textContent = "Failed";
        }
        setTimeout(() => (btn.textContent = "Copy"), 1600);
      };
      btn.addEventListener("click", onClick);
      wrap.appendChild(btn);
      cleanups.push(() => btn.removeEventListener("click", onClick));
    });

    // Lightbox on images
    root.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
      if (img.closest("a")) return;
      img.classList.add("cursor-zoom-in");
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", `Zoom image${img.alt ? `: ${img.alt}` : ""}`);
      const open = () => setLightbox({ src: img.currentSrc || img.src, alt: img.alt });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      };
      img.addEventListener("click", open);
      img.addEventListener("keydown", onKey);
      cleanups.push(() => {
        img.removeEventListener("click", open);
        img.removeEventListener("keydown", onKey);
      });
    });

    // Offset-aware anchors
    root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
      const onClick = (e: MouseEvent) => {
        const id = decodeURIComponent(a.getAttribute("href")!.slice(1));
        const el = document.getElementById(id);
        if (!el) return;
        e.preventDefault();
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", `#${id}`);
      };
      a.addEventListener("click", onClick);
      a.removeAttribute("target");
      cleanups.push(() => a.removeEventListener("click", onClick));
    });

    return () => cleanups.forEach((fn) => fn());
  }, [targetId]);

  // Lightbox keyboard + scroll lock
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [lightbox, close]);

  if (!lightbox) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lightbox.alt || "Image preview"}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 animate-fade-in"
      onClick={close}
    >
      <button
        type="button"
        onClick={close}
        autoFocus
        aria-label="Close image preview"
        className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <X className="h-5 w-5" />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={lightbox.src}
        alt={lightbox.alt}
        className="max-h-[92vh] max-w-[96vw] rounded-lg object-contain shadow-lg animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      />
      {lightbox.alt && (
        <p className="absolute bottom-5 left-1/2 max-w-[80vw] -translate-x-1/2 truncate text-center text-sm text-white/80">
          {lightbox.alt}
        </p>
      )}
      <ZoomIn className="sr-only" />
    </div>
  );
}

export default ArticleEnhancer;
