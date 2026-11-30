"use client";
import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { cn } from "@/libs/utils";
import { useToast } from "../ui/Toast";
import { Tooltip } from "../ui/Tooltip";

export function BookmarkButton({
  postId,
  initialBookmarked,
  isLoggedIn,
  size = "md",
  className,
  showLabel,
  onChange,
}: {
  postId: string;
  initialBookmarked: boolean;
  isLoggedIn: boolean;
  size?: "sm" | "md";
  className?: string;
  showLabel?: boolean;
  onChange?: (bookmarked: boolean) => void;
}) {
  const [saved, setSaved] = useState(initialBookmarked);
  const [pending, start] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  const toggle = () => {
    if (!isLoggedIn) {
      toast.info("Sign in to save stories to your library");
      router.push(`/signin?next=${encodeURIComponent(pathname)}`);
      return;
    }
    const next = !saved;
    setSaved(next);
    start(async () => {
      try {
        const res = await fetch(`/api/post/${postId}/bookmark`, { method: "POST" });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setSaved(!!data.bookmarked);
        onChange?.(!!data.bookmarked);
        toast.toast({
          title: data.bookmarked ? "Saved to your library" : "Removed from your library",
          tone: "success",
          action: data.bookmarked ? { label: "View library", onClick: () => router.push("/library") } : undefined,
        });
      } catch {
        setSaved(!next);
        toast.error("Could not update bookmark");
      }
    });
  };

  return (
    <Tooltip content={saved ? "Remove from library" : "Save to library"}>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        aria-label={saved ? "Remove bookmark" : "Bookmark"}
        disabled={pending}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-edge bg-surface font-medium transition-colors hover:border-edge-strong hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-70",
          size === "sm" ? "h-8 px-2.5 text-xs" : "h-10 px-3.5 text-sm",
          saved ? "text-accent" : "text-fg-muted",
          className
        )}
      >
        <Bookmark className={cn(size === "sm" ? "h-3.5 w-3.5" : "h-[18px] w-[18px]", saved && "fill-current")} aria-hidden />
        {showLabel && <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>}
      </button>
    </Tooltip>
  );
}

export default BookmarkButton;
