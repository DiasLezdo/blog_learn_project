"use client";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CornerDownRight, ExternalLink, MessageCircle, Search, Trash2, X } from "lucide-react";
import { cn, fullName, timeAgo } from "@/libs/utils";
import type { CommentRow } from "./data";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { ConfirmDialog } from "../ui/Dialog";
import { EmptyState } from "../ui/EmptyState";
import { Input } from "../ui/Input";
import { useToast } from "../ui/Toast";

export function CommentsModeration({ comments, compact, title }: { comments: CommentRow[]; compact?: boolean; title?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [target, setTarget] = useState<CommentRow | null>(null);
  const [pending, start] = useTransition();

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return comments;
    return comments.filter(
      (c) =>
        c.text.toLowerCase().includes(term) ||
        c.postTitle.toLowerCase().includes(term) ||
        (c.user && fullName(c.user.firstName, c.user.lastName).toLowerCase().includes(term))
    );
  }, [comments, q]);

  const remove = (c: CommentRow) => {
    start(async () => {
      try {
        const res = await fetch("/api/post/comment", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ commentId: c._id, postId: c.postId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Delete failed");
        toast.success("Comment removed");
        setTarget(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Delete failed");
      }
    });
  };

  if (comments.length === 0) {
    return (
      <EmptyState
        compact={compact}
        icon={<MessageCircle />}
        title="No comments yet"
        description={title ? "Nobody has commented on this story yet." : "Comments readers leave on your stories will show up here for review."}
      />
    );
  }

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="max-w-md">
          <label htmlFor="comments-search" className="sr-only">
            Search comments
          </label>
          <Input
            id="comments-search"
            type="search"
            placeholder="Search comments, stories or people"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            leftIcon={<Search />}
            rightIcon={
              q ? (
                <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="pointer-events-auto rounded p-0.5 hover:text-fg">
                  <X />
                </button>
              ) : undefined
            }
          />
        </div>
      )}

      {rows.length === 0 ? (
        <EmptyState compact icon={<Search />} title="No matching comments" description="Try a different search term." />
      ) : (
        <ul className="surface-card divide-y divide-edge">
          {rows.map((c) => (
            <li key={c._id} className="flex gap-3 p-4">
              <Avatar src={c.user?.avatar} firstName={c.user?.firstName} lastName={c.user?.lastName} size="sm" className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-fg-muted">
                  {c.user ? (
                    <Link href={`/author/${c.user._id}`} className="font-medium text-fg hover:underline">
                      {fullName(c.user.firstName, c.user.lastName)}
                    </Link>
                  ) : (
                    <span className="font-medium text-fg">Deleted user</span>
                  )}
                  <span aria-hidden>·</span>
                  <time dateTime={c.createdAt}>{timeAgo(c.createdAt)}</time>
                  {c.parent && (
                    <span className="inline-flex items-center gap-1 text-fg-subtle">
                      <CornerDownRight className="h-3 w-3" aria-hidden /> reply
                    </span>
                  )}
                </div>
                <p className={cn("mt-1 whitespace-pre-wrap break-words text-sm text-fg", compact && "line-clamp-3")}>{c.text}</p>
                {!title && (
                  <Link href={`/home/${c.postId}#comments`} className="mt-1.5 inline-flex items-center gap-1 text-xs text-fg-muted hover:text-accent hover:underline">
                    on “{c.postTitle}” <ExternalLink className="h-3 w-3" aria-hidden />
                  </Link>
                )}
              </div>
              <Button size="icon-sm" variant="ghost" aria-label="Delete comment" onClick={() => setTarget(c)} className="shrink-0 text-fg-muted hover:text-danger">
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={!!target}
        onOpenChange={(o) => !o && setTarget(null)}
        title="Delete this comment?"
        description="The comment and any replies to it will be permanently removed."
        confirmLabel="Delete"
        destructive
        loading={pending}
        onConfirm={() => {
          if (target) remove(target);
        }}
      />
    </div>
  );
}

export default CommentsModeration;
