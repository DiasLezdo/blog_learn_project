"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CornerDownRight, MessageCircle, Trash2 } from "lucide-react";
import { cn, fullName, timeAgo } from "@/libs/utils";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { Textarea } from "../ui/Input";
import { FieldError } from "../ui/Field";
import { ConfirmDialog } from "../ui/Dialog";
import { EmptyState } from "../ui/EmptyState";
import { useToast } from "../ui/Toast";

export interface CommentUser {
  _id: string;
  firstName: string;
  lastName?: string;
  avatar?: string;
  profession?: string;
}

export interface CommentData {
  _id: string;
  text: string;
  parent: string | null;
  createdAt: string;
  user: CommentUser | null;
}

export interface CommentsProps {
  postId: string;
  postOwnerId: string;
  initialComments: CommentData[];
  currentUser: { _id: string; firstName: string; lastName?: string; avatar?: string; role: number } | null;
}

function CommentForm({
  onSubmit,
  placeholder,
  submitLabel,
  autoFocus,
  onCancel,
  compact,
  avatar,
}: {
  onSubmit: (text: string) => Promise<boolean>;
  placeholder: string;
  submitLabel: string;
  autoFocus?: boolean;
  onCancel?: () => void;
  compact?: boolean;
  avatar?: React.ReactNode;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const id = `comment-${submitLabel.replace(/\s+/g, "-").toLowerCase()}-${Math.random().toString(36).slice(2, 7)}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (t.length < 2) return setError("Write at least a couple of characters.");
    if (t.length > 2000) return setError("Comments are limited to 2000 characters.");
    setError("");
    setBusy(true);
    const ok = await onSubmit(t);
    setBusy(false);
    if (ok) {
      setText("");
      onCancel?.();
    }
  };

  return (
    <form onSubmit={submit} className="flex gap-3">
      {avatar && <div className="mt-1 shrink-0">{avatar}</div>}
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="sr-only">
          {placeholder}
        </label>
        <Textarea
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          rows={compact ? 2 : 3}
          aria-invalid={!!error}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit(e);
          }}
          className={cn(compact ? "min-h-[64px]" : "min-h-[88px]")}
        />
        <FieldError>{error}</FieldError>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className={cn("text-xs text-fg-subtle", text.length > 1900 && "text-warning")}>{text.length}/2000</span>
          <div className="flex items-center gap-2">
            {onCancel && (
              <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={busy}>
                Cancel
              </Button>
            )}
            <Button type="submit" size="sm" loading={busy} disabled={text.trim().length === 0}>
              {submitLabel}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}

function CommentItem({
  comment,
  replies,
  canDelete,
  canReply,
  onReply,
  onDelete,
  isOwner,
}: {
  comment: CommentData;
  replies: CommentData[];
  canDelete: (c: CommentData) => boolean;
  canReply: boolean;
  onReply: (parentId: string, text: string) => Promise<boolean>;
  onDelete: (c: CommentData) => void;
  isOwner: (c: CommentData) => boolean;
}) {
  const [replying, setReplying] = useState(false);
  const name = comment.user ? fullName(comment.user.firstName, comment.user.lastName) : "Deleted user";

  const body = (c: CommentData, isReply?: boolean) => {
    const n = c.user ? fullName(c.user.firstName, c.user.lastName) : "Deleted user";
    return (
      <article key={c._id} id={`comment-${c._id}`} className={cn("group flex gap-3", isReply && "mt-4")}>
        {c.user ? (
          <Link href={`/author/${c.user._id}`} className="mt-0.5 shrink-0 rounded-full">
            <Avatar src={c.user.avatar} firstName={c.user.firstName} lastName={c.user.lastName} size={isReply ? "sm" : "md"} />
          </Link>
        ) : (
          <Avatar size={isReply ? "sm" : "md"} />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {c.user ? (
              <Link href={`/author/${c.user._id}`} className="text-sm font-semibold text-fg hover:underline underline-offset-4">
                {n}
              </Link>
            ) : (
              <span className="text-sm font-semibold text-fg-muted">{n}</span>
            )}
            {isOwner(c) && <span className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">Author</span>}
            {c.user?.profession && <span className="text-xs text-fg-muted">{c.user.profession}</span>}
            <time dateTime={c.createdAt} className="text-xs text-fg-subtle">
              {timeAgo(c.createdAt)}
            </time>
          </div>
          <p className="mt-1 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-fg">{c.text}</p>
          <div className="mt-1.5 flex items-center gap-1">
            {!isReply && canReply && (
              <button
                type="button"
                onClick={() => setReplying((r) => !r)}
                className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-fg-muted transition-colors hover:bg-raised hover:text-fg"
              >
                <CornerDownRight className="h-3.5 w-3.5" aria-hidden /> Reply
              </button>
            )}
            {canDelete(c) && (
              <button
                type="button"
                onClick={() => onDelete(c)}
                aria-label="Delete comment"
                className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-fg-muted transition-colors hover:bg-danger-soft hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <li className="py-6">
      {body(comment)}
      {(replies.length > 0 || replying) && (
        <div className="ml-5 mt-2 border-l-2 border-edge pl-5 sm:ml-[3.25rem] sm:pl-5">
          {replies.map((r) => body(r, true))}
          {replying && (
            <div className="mt-4">
              <CommentForm
                compact
                autoFocus
                placeholder={`Reply to ${name}`}
                submitLabel="Reply"
                onCancel={() => setReplying(false)}
                onSubmit={(text) => onReply(comment._id, text)}
              />
            </div>
          )}
        </div>
      )}
    </li>
  );
}

export function Comments({ postId, postOwnerId, initialComments, currentUser }: CommentsProps) {
  const [comments, setComments] = useState<CommentData[]>(initialComments);
  const [pendingDelete, setPendingDelete] = useState<CommentData | null>(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();

  const { roots, repliesByParent } = useMemo(() => {
    const roots = comments.filter((c) => !c.parent).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    const repliesByParent = new Map<string, CommentData[]>();
    for (const c of comments) {
      if (!c.parent) continue;
      const list = repliesByParent.get(c.parent) ?? [];
      list.push(c);
      repliesByParent.set(c.parent, list);
    }
    repliesByParent.forEach((list) => list.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)));
    return { roots, repliesByParent };
  }, [comments]);

  const isOwner = (c: CommentData) => !!c.user && c.user._id === postOwnerId;
  const canDelete = (c: CommentData) =>
    !!currentUser && (currentUser.role === 1 || currentUser._id === postOwnerId || (!!c.user && c.user._id === currentUser._id));

  const post = async (text: string, parentId?: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/post/comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parentId ? { comment: text, postId, parentId } : { comment: text, postId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 200 && data.comment) {
        setComments((prev) => [...prev, { ...data.comment, createdAt: String(data.comment.createdAt) }]);
        toast.success(parentId ? "Reply posted" : "Comment posted");
        router.refresh();
        return true;
      }
      if (res.status === 400 || res.status === 401) {
        toast.info("Please sign in to comment");
        router.push(`/signin?next=${encodeURIComponent(pathname)}`);
        return false;
      }
      toast.error(data.error || "Could not post your comment");
      return false;
    } catch {
      toast.error("Network error. Please try again.");
      return false;
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const target = pendingDelete;
    try {
      const res = await fetch("/api/post/comment", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentId: target._id, postId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setComments((prev) => prev.filter((c) => c._id !== target._id && c.parent !== target._id));
        toast.success("Comment deleted");
        router.refresh();
      } else {
        toast.error(data.error || "Could not delete comment");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  return (
    <section id="comments" aria-labelledby="comments-heading" className="mt-14 scroll-mt-24">
      <h2 id="comments-heading" className="font-sans text-xl font-semibold tracking-normal">
        Discussion <span className="text-fg-muted">({comments.length})</span>
      </h2>

      <div className="mt-6">
        {currentUser ? (
          <CommentForm
            placeholder="Share your thoughts…"
            submitLabel="Post comment"
            onSubmit={(text) => post(text)}
            avatar={<Avatar src={currentUser.avatar} firstName={currentUser.firstName} lastName={currentUser.lastName} size="md" />}
          />
        ) : (
          <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-edge bg-raised/60 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-fg">Join the conversation</p>
              <p className="text-sm text-fg-muted">Sign in to leave a comment or reply.</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" href={`/signin?next=${encodeURIComponent(pathname)}`}>
                Sign in
              </Button>
              <Button size="sm" variant="ghost" href="/signup">
                Create account
              </Button>
            </div>
          </div>
        )}
      </div>

      {roots.length === 0 ? (
        <EmptyState
          compact
          className="mt-8"
          icon={<MessageCircle />}
          title="No comments yet"
          description="Be the first to share what you think about this story."
        />
      ) : (
        <ul className="mt-4 divide-y divide-edge">
          {roots.map((c) => (
            <CommentItem
              key={c._id}
              comment={c}
              replies={repliesByParent.get(c._id) ?? []}
              canDelete={canDelete}
              canReply={!!currentUser}
              isOwner={isOwner}
              onReply={(parentId, text) => post(text, parentId)}
              onDelete={(target) => setPendingDelete(target)}
            />
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title="Delete this comment?"
        description="This will also remove any replies to it. This can't be undone."
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </section>
  );
}

export default Comments;
