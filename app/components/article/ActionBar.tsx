"use client";
import { MessageCircle } from "lucide-react";
import { cn, formatCompact } from "@/libs/utils";
import { LikeButton } from "../post/LikeButton";
import { BookmarkButton } from "../post/BookmarkButton";
import { ShareMenu } from "./ShareMenu";
import { ReaderControls } from "./ReaderControls";
import { Tooltip } from "../ui/Tooltip";

export interface ActionBarProps {
  postId: string;
  url: string;
  title: string;
  liked: boolean;
  likesCount: number;
  bookmarked: boolean;
  commentsCount: number;
  isLoggedIn: boolean;
  /** Fixed to the bottom on small screens. */
  sticky?: boolean;
  showReaderControls?: boolean;
  className?: string;
}

export function ActionBar({
  postId,
  url,
  title,
  liked,
  likesCount,
  bookmarked,
  commentsCount,
  isLoggedIn,
  sticky,
  showReaderControls,
  className,
}: ActionBarProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2",
        sticky &&
          "fixed inset-x-0 bottom-0 z-30 border-t border-edge bg-canvas/90 px-4 py-2.5 backdrop-blur-xl sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <LikeButton postId={postId} initialLiked={liked} initialCount={likesCount} isLoggedIn={isLoggedIn} />
        <Tooltip content="Jump to comments">
          <a
            href="#comments"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-edge bg-surface px-3.5 text-sm font-medium text-fg-muted transition-colors hover:border-edge-strong hover:bg-raised hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={`${commentsCount} comments`}
          >
            <MessageCircle className="h-[18px] w-[18px]" aria-hidden />
            <span className="tabular-nums">{formatCompact(commentsCount)}</span>
          </a>
        </Tooltip>
      </div>
      <div className="flex items-center gap-2">
        <BookmarkButton postId={postId} initialBookmarked={bookmarked} isLoggedIn={isLoggedIn} />
        <ShareMenu url={url} title={title} />
        {showReaderControls && <ReaderControls />}
      </div>
    </div>
  );
}

export default ActionBar;
