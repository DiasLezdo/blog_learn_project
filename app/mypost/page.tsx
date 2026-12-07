import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, ChevronRight, FileText, LayoutDashboard, Pencil, PenLine } from "lucide-react";
import mongoose from "mongoose";
import dbConnect from "@/libs/dbConn";
import { getCurrentUser } from "@/libs/auth";
import { cn } from "@/libs/utils";
import Post from "@/models/post";
import "@/models/user";
import type { LeanPost } from "@/libs/types";
import { PostCard, toPostCardData } from "@/app/components/post/PostCard";
import { Button } from "@/app/components/ui/Button";
import { buttonClasses } from "@/app/components/ui/buttonStyles";
import { EmptyState } from "@/app/components/ui/EmptyState";

export const dynamic = "force-dynamic";
export const metadata = { title: "My posts" };

const PAGE_SIZE = 10;
const TABS = [
  { key: "all", label: "All" },
  { key: "published", label: "Published" },
  { key: "draft", label: "Drafts" },
  { key: "scheduled", label: "Scheduled" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

export default async function MyPostsPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/mypost");

  const sp = await searchParams;
  const status: TabKey = TABS.some((t) => t.key === sp.status) ? (sp.status as TabKey) : "all";
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);

  await dbConnect();
  const filter: Record<string, unknown> = { createdUser: user._id };
  if (status !== "all") filter.status = status;

  const [docs, total, counts] = await Promise.all([
    Post.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .select("title description thumbnail coverAlt tags category readingTime publishedAt createdAt likes comments views status visible createdUser")
      .populate({ path: "createdUser", select: "firstName lastName avatar" })
      .lean<LeanPost[]>(),
    Post.countDocuments(filter),
    Post.aggregate([{ $match: { createdUser: new mongoose.Types.ObjectId(user._id) } }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);

  const countMap: Record<string, number> = { all: 0 };
  for (const c of counts) {
    countMap[c._id ?? "published"] = c.n;
    countMap.all += c.n;
  }
  const posts = docs.map(toPostCardData);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (p: number) => `/mypost?status=${status}&page=${p}`;

  return (
    <div className="container-page py-8 animate-in">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">My posts</h1>
          <p className="mt-1 text-sm text-fg-muted">Everything you&apos;ve written, from drafts to published stories.</p>
        </div>
        <div className="flex gap-2">
          <Button href="/dashboard" variant="outline" leftIcon={<LayoutDashboard className="h-4 w-4" />}>
            Dashboard
          </Button>
          <Button href="/post" leftIcon={<PenLine className="h-4 w-4" />}>
            New story
          </Button>
        </div>
      </header>

      <nav aria-label="Filter by status" className="no-scrollbar mt-6 flex gap-1 overflow-x-auto border-b border-edge">
        {TABS.map((t) => {
          const active = t.key === status;
          return (
            <Link
              key={t.key}
              href={`/mypost?status=${t.key}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "-mb-px inline-flex h-10 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors",
                active ? "border-accent text-fg" : "border-transparent text-fg-muted hover:text-fg"
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 text-xs tabular-nums", active ? "bg-accent-soft text-accent" : "bg-raised text-fg-subtle")}>{countMap[t.key] ?? 0}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mx-auto mt-2 max-w-3xl">
        {posts.length === 0 ? (
          <EmptyState
            className="mt-6"
            icon={<FileText />}
            title={status === "all" ? "You haven't written anything yet" : `No ${status === "draft" ? "drafts" : status} stories`}
            description={status === "all" ? "Your stories, drafts and scheduled posts will appear here." : "Try another tab, or start something new."}
            action={
              <Button href="/post" leftIcon={<Pencil className="h-4 w-4" />}>
                Write your first story
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-edge">
            {posts.map((p) => (
              <li key={p._id}>
                <PostCard
                  post={p}
                  variant="list"
                  showStatus
                  href={p.status === "published" ? `/home/${p._id}` : `/home/${p._id}/edit`}
                  actions={
                    <Link href={`/home/${p._id}/edit`} className={buttonClasses("outline", "xs")} aria-label={`Edit ${p.title}`}>
                      <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
                    </Link>
                  }
                />
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-8 flex items-center justify-between border-t border-edge pt-4">
            <Link
              href={href(page - 1)}
              aria-disabled={page <= 1}
              className={cn(buttonClasses("outline", "sm"), page <= 1 && "pointer-events-none opacity-50")}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
            </Link>
            <span className="text-sm text-fg-muted">
              Page {page} of {totalPages}
            </span>
            <Link
              href={href(page + 1)}
              aria-disabled={page >= totalPages}
              className={cn(buttonClasses("outline", "sm"), page >= totalPages && "pointer-events-none opacity-50")}
            >
              Next <ChevronRight className="h-4 w-4" aria-hidden />
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}
