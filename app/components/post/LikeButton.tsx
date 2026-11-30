"use client";
import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { cn, formatCompact } from "@/libs/utils";
import { useToast } from "../ui/Toast";
import { Tooltip } from "../ui/Tooltip";

export function LikeButton({
  postId,
  initialLiked,
  initialCount,
  isLoggedIn,
  size = "md",
  className,
  showLabel,
}: {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
  isLoggedIn: boolean;
  size?: "sm" | "md";
  className?: string;
  showLabel?: boolean;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [pop, setPop] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  const toggle = () => {
    if (!isLoggedIn) {
      toast.info("Sign in to like stories");
      router.push(`/signin?next=${encodeURIComponent(pathname)}`);
      return;
    }
    const next = !liked;
    setLiked(next);
    setCount((c) => Math.max(0, c + (next ? 1 : -1)));
    if (next) {
      setPop(true);
      setTimeout(() => setPop(false), 300);
    }
    start(async () => {
      try {
        const res = await fetch(`/api/post/${postId}/like`, { method: "POST" });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setLiked(!!data.liked);
        if (typeof data.count === "number") setCount(data.count);
      } catch {
        setLiked(!next);
        setCount((c) => Math.max(0, c + (next ? -1 : 1)));
        toast.error("Could not update like");
      }
    });
  };

  return (
    <Tooltip content={liked ? "Unlike" : "Like"}>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={liked}
        aria-label={liked ? `Unlike, ${count} likes` : `Like, ${count} likes`}
        disabled={pending}
        className={cn(
          "group inline-flex items-center gap-1.5 rounded-full border border-edge bg-surface font-medium transition-colors hover:border-edge-strong hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-70",
          size === "sm" ? "h-8 px-2.5 text-xs" : "h-10 px-3.5 text-sm",
          liked ? "text-danger" : "text-fg-muted",
          className
        )}
      >
        <Heart
          className={cn("transition-transform", size === "sm" ? "h-3.5 w-3.5" : "h-[18px] w-[18px]", liked && "fill-current", pop && "scale-125")}
          aria-hidden
        />
        <span className="tabular-nums">{formatCompact(count)}</span>
        {showLabel && <span className="hidden sm:inline">{liked ? "Liked" : "Like"}</span>}
      </button>
    </Tooltip>
  );
}

export default LikeButton;
