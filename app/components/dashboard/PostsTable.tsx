"use client";
import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpDown,
  BarChart3,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { cn, formatCompact, formatDate, fullName } from "@/libs/utils";
import type { PostRow } from "./data";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Input, Select } from "../ui/Input";
import { ConfirmDialog } from "../ui/Dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/DropdownMenu";
import { EmptyState } from "../ui/EmptyState";
import { useToast } from "../ui/Toast";

type StatusFilter = "all" | "published" | "draft" | "scheduled";
type VisFilter = "all" | "public" | "private" | "unlisted";
type SortKey = "date" | "views" | "likes" | "title";
type BulkAction = "delete" | "publish" | "unpublish" | "private" | "public";

const statusTone = { published: "success", draft: "warning", scheduled: "info" } as const;

function StatusBadge({ status }: { status: PostRow["status"] }) {
  return (
    <Badge tone={statusTone[status]} dot>
      {status === "published" ? "Published" : status === "draft" ? "Draft" : "Scheduled"}
    </Badge>
  );
}

export function PostsTable({ posts, mode = "author", initialStatus = "all" }: { posts: PostRow[]; mode?: "author" | "admin"; initialStatus?: StatusFilter }) {
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>(initialStatus);
  const [vis, setVis] = useState<VisFilter>("all");
  const [sort, setSort] = useState<SortKey>("date");
  const [dir, setDir] = useState<"asc" | "desc">("desc");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<{ kind: "bulk"; action: BulkAction } | { kind: "one"; id: string; title: string } | null>(null);
  const [pending, start] = useTransition();

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    let out = posts.filter((p) => {
      if (status !== "all" && p.status !== status) return false;
      if (vis !== "all" && p.visible !== vis) return false;
      if (term && !p.title.toLowerCase().includes(term) && !p.tags.some((t) => t.includes(term)) && !(p.author && fullName(p.author.firstName, p.author.lastName).toLowerCase().includes(term))) return false;
      return true;
    });
    const mul = dir === "asc" ? 1 : -1;
    out = [...out].sort((a, b) => {
      switch (sort) {
        case "views":
          return (a.views - b.views) * mul;
        case "likes":
          return (a.likesCount - b.likesCount) * mul;
        case "title":
          return a.title.localeCompare(b.title) * mul;
        default:
          return ((a.publishedAt ?? a.createdAt) < (b.publishedAt ?? b.createdAt) ? -1 : 1) * mul;
      }
    });
    return out;
  }, [posts, q, status, vis, sort, dir]);

  const allVisibleSelected = rows.length > 0 && rows.every((r) => selected.has(r._id));
  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) rows.forEach((r) => next.delete(r._id));
      else rows.forEach((r) => next.add(r._id));
      return next;
    });
  };
  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const runBulk = (action: BulkAction) => {
    const ids = Array.from(selected);
    if (!ids.length) return;
    start(async () => {
      try {
        const res = await fetch("/api/post/bulk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids, action }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Action failed");
        toast.success(data.message ?? "Done", `${data.count ?? ids.length} ${ids.length === 1 ? "story" : "stories"} updated`);
        setSelected(new Set());
        setConfirm(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Action failed");
      }
    });
  };

  const deleteOne = (id: string) => {
    start(async () => {
      try {
        const res = await fetch(`/api/post/${id}`, { method: "DELETE" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Delete failed");
        toast.success("Story deleted");
        setConfirm(null);
        setSelected((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Delete failed");
      }
    });
  };
  const ariaSort = (key: SortKey): "ascending" | "descending" | "none" => (sort === key ? (dir === "asc" ? "ascending" : "descending") : "none");


  const sortBtn = (key: SortKey, label: string) => (
    <button
      type="button"
      onClick={() => {
        if (sort === key) setDir((d) => (d === "asc" ? "desc" : "asc"));
        else {
          setSort(key);
          setDir(key === "title" ? "asc" : "desc");
        }
      }}
      className={cn("inline-flex items-center gap-1 rounded hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent", sort === key && "text-fg")}
    >
      {label}
      <ArrowUpDown className="h-3 w-3" aria-hidden />
    </button>
  );

  const bulkDisabled = selected.size === 0 || pending;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex-1">
          <label htmlFor="posts-search" className="sr-only">
            Search stories
          </label>
          <Input
            id="posts-search"
            type="search"
            placeholder={mode === "admin" ? "Search title, tag or author" : "Search title or tag"}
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
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <div>
            <label htmlFor="posts-status" className="sr-only">
              Status
            </label>
            <Select id="posts-status" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} className="sm:w-36">
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
              <option value="scheduled">Scheduled</option>
            </Select>
          </div>
          <div>
            <label htmlFor="posts-vis" className="sr-only">
              Visibility
            </label>
            <Select id="posts-vis" value={vis} onChange={(e) => setVis(e.target.value as VisFilter)} className="sm:w-36">
              <option value="all">Any visibility</option>
              <option value="public">Public</option>
              <option value="unlisted">Unlisted</option>
              <option value="private">Private</option>
            </Select>
          </div>
          <div className="col-span-2">
            <label htmlFor="posts-sort" className="sr-only">
              Sort
            </label>
            <Select
              id="posts-sort"
              value={`${sort}:${dir}`}
              onChange={(e) => {
                const [s, d] = e.target.value.split(":") as [SortKey, "asc" | "desc"];
                setSort(s);
                setDir(d);
              }}
              className="sm:w-44"
            >
              <option value="date:desc">Newest first</option>
              <option value="date:asc">Oldest first</option>
              <option value="views:desc">Most viewed</option>
              <option value="likes:desc">Most liked</option>
              <option value="title:asc">Title A–Z</option>
            </Select>
          </div>
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div role="region" aria-label="Bulk actions" className="flex flex-wrap items-center gap-2 rounded-lg border border-accent/30 bg-accent-soft/40 px-3 py-2 animate-slide-down">
          <span className="text-sm font-medium">
            {selected.size} selected
          </span>
          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            <Button size="xs" variant="secondary" disabled={bulkDisabled} onClick={() => runBulk("publish")} leftIcon={<Upload className="h-3.5 w-3.5" />}>
              Publish
            </Button>
            <Button size="xs" variant="secondary" disabled={bulkDisabled} onClick={() => runBulk("unpublish")} leftIcon={<FileText className="h-3.5 w-3.5" />}>
              Unpublish
            </Button>
            <Button size="xs" variant="secondary" disabled={bulkDisabled} onClick={() => runBulk("public")} leftIcon={<Globe className="h-3.5 w-3.5" />}>
              Make public
            </Button>
            <Button size="xs" variant="secondary" disabled={bulkDisabled} onClick={() => runBulk("private")} leftIcon={<EyeOff className="h-3.5 w-3.5" />}>
              Make private
            </Button>
            <Button size="xs" variant="danger" disabled={bulkDisabled} onClick={() => setConfirm({ kind: "bulk", action: "delete" })} leftIcon={<Trash2 className="h-3.5 w-3.5" />}>
              Delete
            </Button>
            <Button size="xs" variant="ghost" onClick={() => setSelected(new Set())} aria-label="Clear selection">
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        <EmptyState
          icon={<FileText />}
          title={posts.length === 0 ? "No stories yet" : "No stories match these filters"}
          description={posts.length === 0 ? "Everything you write shows up here, including drafts." : "Try clearing the search or choosing a different status."}
          action={
            posts.length === 0 ? (
              <Button href="/post" leftIcon={<Pencil className="h-4 w-4" />}>
                Write your first story
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setQ("");
                  setStatus("all");
                  setVis("all");
                }}
              >
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="surface-card hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-raised/60 text-xs uppercase tracking-wide text-fg-subtle">
                <tr>
                  <th scope="col" className="w-10 px-3 py-2.5">
                    <input
                      type="checkbox"
                      aria-label="Select all visible stories"
                      checked={allVisibleSelected}
                      onChange={toggleAll}
                      className="h-4 w-4 cursor-pointer rounded border-edge-strong accent-[rgb(var(--c-accent))]"
                    />
                  </th>
                  <th scope="col" aria-sort={ariaSort("title")} className="px-3 py-2.5 text-left font-medium">
                    {sortBtn("title", "Story")}
                  </th>
                  {mode === "admin" && (
                    <th scope="col" className="px-3 py-2.5 text-left font-medium">
                      Author
                    </th>
                  )}
                  <th scope="col" className="px-3 py-2.5 text-left font-medium">
                    Status
                  </th>
                  <th scope="col" aria-sort={ariaSort("views")} className="px-3 py-2.5 text-right font-medium">
                    {sortBtn("views", "Views")}
                  </th>
                  <th scope="col" aria-sort={ariaSort("likes")} className="px-3 py-2.5 text-right font-medium">
                    {sortBtn("likes", "Likes")}
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">
                    Comments
                  </th>
                  <th scope="col" aria-sort={ariaSort("date")} className="px-3 py-2.5 text-left font-medium">
                    {sortBtn("date", "Date")}
                  </th>
                  <th scope="col" className="w-12 px-3 py-2.5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-edge">
                {rows.map((p) => (
                  <tr key={p._id} className={cn("transition-colors hover:bg-raised/40", selected.has(p._id) && "bg-accent-soft/30")}>
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${p.title}`}
                        checked={selected.has(p._id)}
                        onChange={() => toggleOne(p._id)}
                        className="h-4 w-4 cursor-pointer rounded border-edge-strong accent-[rgb(var(--c-accent))]"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-raised">
                          {p.thumbnail && <Image src={p.thumbnail} alt="" fill sizes="64px" className="object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <Link href={`/home/${p._id}/edit`} className="line-clamp-1 font-medium text-fg hover:underline underline-offset-4">
                            {p.title}
                          </Link>
                          <p className="truncate text-xs text-fg-muted">
                            {p.category || "Uncategorised"} · {p.readingTime} min
                            {p.visible !== "public" && <> · {p.visible}</>}
                          </p>
                        </div>
                      </div>
                    </td>
                    {mode === "admin" && (
                      <td className="px-3 py-3 text-fg-muted">
                        {p.author ? (
                          <Link href={`/author/${p.author._id}`} className="hover:text-fg hover:underline">
                            {fullName(p.author.firstName, p.author.lastName)}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                    )}
                    <td className="px-3 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatCompact(p.views)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatCompact(p.likesCount)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatCompact(p.commentsCount)}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-fg-muted">
                      {p.status === "scheduled" && p.scheduledAt ? `Goes live ${formatDate(p.scheduledAt)}` : formatDate(p.publishedAt ?? p.createdAt)}
                    </td>
                    <td className="px-3 py-3">
                      <RowMenu post={p} onDelete={() => setConfirm({ kind: "one", id: p._id, title: p.title })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {rows.map((p) => (
              <li key={p._id} className={cn("surface-card p-4", selected.has(p._id) && "border-accent/40 bg-accent-soft/20")}>
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    aria-label={`Select ${p.title}`}
                    checked={selected.has(p._id)}
                    onChange={() => toggleOne(p._id)}
                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded accent-[rgb(var(--c-accent))]"
                  />
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-raised">
                    {p.thumbnail && <Image src={p.thumbnail} alt="" fill sizes="80px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/home/${p._id}/edit`} className="line-clamp-2 text-sm font-medium leading-snug hover:underline underline-offset-4">
                      {p.title}
                    </Link>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusBadge status={p.status} />
                      <span className="text-xs text-fg-muted">{formatDate(p.publishedAt ?? p.createdAt)}</span>
                    </div>
                  </div>
                  <RowMenu post={p} onDelete={() => setConfirm({ kind: "one", id: p._id, title: p.title })} />
                </div>
                <div className="mt-3 flex items-center gap-4 text-xs text-fg-muted">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" aria-hidden /> {formatCompact(p.views)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5" aria-hidden /> {formatCompact(p.likesCount)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden /> {formatCompact(p.commentsCount)}
                  </span>
                  {mode === "admin" && p.author && <span className="ml-auto truncate">{fullName(p.author.firstName, p.author.lastName)}</span>}
                </div>
              </li>
            ))}
          </ul>
          <p className="text-xs text-fg-subtle">
            Showing {rows.length} of {posts.length} {posts.length === 1 ? "story" : "stories"}
          </p>
        </>
      )}

      <ConfirmDialog
        open={confirm?.kind === "bulk"}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={`Delete ${selected.size} ${selected.size === 1 ? "story" : "stories"}?`}
        description="This permanently removes the selected stories and their comments. This cannot be undone."
        confirmLabel="Delete"
        destructive
        loading={pending}
        onConfirm={() => runBulk("delete")}
      />
      <ConfirmDialog
        open={confirm?.kind === "one"}
        onOpenChange={(o) => !o && setConfirm(null)}
        title="Delete this story?"
        description={confirm?.kind === "one" ? <>“{confirm.title}” and its comments will be permanently removed.</> : undefined}
        confirmLabel="Delete"
        destructive
        loading={pending}
        onConfirm={() => {
          if (confirm?.kind === "one") deleteOne(confirm.id);
        }}
      />
    </div>
  );
}

function RowMenu({ post, onDelete }: { post: PostRow; onDelete: () => void }) {
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Actions for ${post.title}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-raised hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent data-[state=open]:bg-raised"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => router.push(`/home/${post._id}`)}>
          <Eye /> View
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push(`/home/${post._id}/edit`)}>
          <Pencil /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push(`/dashboard/posts/${post._id}`)}>
          <BarChart3 /> Analytics
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={onDelete}>
          <Trash2 /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default PostsTable;
