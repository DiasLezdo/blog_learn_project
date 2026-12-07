import { Suspense } from "react";
import type { Metadata } from "next";
import { Compass, LogIn, Users } from "lucide-react";
import dbConnect from "@/libs/dbConn";
import { getSessionUser } from "@/libs/auth";
import { publishDuePosts } from "@/libs/posts";
import { POST_CATEGORIES } from "@/libs/utils";
import Post from "@/models/post";
import "@/models/user";
import type { LeanPost } from "@/libs/types";
import { PostCard, toPostCardData, type PostCardData } from "../components/post/PostCard";
import { Feed } from "../components/home/Feed";
import { FeedTabs, type FeedTab } from "../components/home/FeedTabs";
import { Sidebar } from "../components/home/Sidebar";
import { EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Home",
  description: "The latest and most-read stories on Belogoo.",
};

const PUBLIC = { status: "published", visible: "public" } as const;
const PAGE_SIZE = 12;

function parseTab(v: string | undefined): FeedTab {
  return v === "trending" || v === "following" ? v : "latest";
}

function parseCategory(v: string | undefined): string {
  return v && (POST_CATEGORIES as readonly string[]).includes(v) ? v : "";
}

async function loadFeatured(): Promise<PostCardData | null> {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const select = "title description thumbnail coverAlt tags category readingTime views likes comments publishedAt createdAt createdUser";
  const populate = { path: "createdUser", select: "firstName lastName avatar" };
  let post = await Post.findOne({ ...PUBLIC, publishedAt: { $gte: since }, views: { $gt: 0 } })
    .sort({ views: -1, publishedAt: -1 })
    .select(select)
    .populate(populate)
    .lean<LeanPost>();
  if (!post) {
    post = await Post.findOne(PUBLIC).sort({ publishedAt: -1, createdAt: -1 }).select(select).populate(populate).lean<LeanPost>();
  }
  return post ? toPostCardData(post) : null;
}

async function loadLatest(category: string, excludeId?: string) {
  const filter: Record<string, unknown> = { ...PUBLIC };
  if (category) filter.category = category;
  if (excludeId) filter._id = { $ne: excludeId };
  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(PAGE_SIZE)
      .select("title description thumbnail coverAlt tags category readingTime views likes comments publishedAt createdAt createdUser")
      .populate({ path: "createdUser", select: "firstName lastName avatar" })
      .lean<LeanPost[]>(),
    Post.countDocuments(filter),
  ]);
  return { posts: posts.map(toPostCardData), total, hasMore: total > PAGE_SIZE };
}

function SidebarSkeleton() {
  return (
    <div className="space-y-5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="surface-card space-y-3 p-5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ tab?: string; category?: string }> }) {
  const sp = await searchParams;
  const tab = parseTab(sp.tab);
  const category = parseCategory(sp.category);

  await dbConnect();
  await publishDuePosts();
  const session = await getSessionUser();

  const featured = tab === "latest" && !category ? await loadFeatured() : null;
  const latest = tab === "latest" ? await loadLatest(category) : null;

  const feedParams =
    tab === "trending"
      ? { sort: "trending" as const, category }
      : tab === "following"
      ? { following: true, category }
      : { sort: "latest" as const, category };

  const followingEmpty = !session ? (
    <EmptyState
      icon={<LogIn />}
      title="Sign in to see your Following feed"
      description="Follow writers you enjoy and their new stories will show up here."
      action={
        <>
          <Button href="/signin?next=/home?tab=following">Sign in</Button>
          <Button href="/home" variant="ghost">
            Browse latest
          </Button>
        </>
      }
    />
  ) : (
    <EmptyState
      icon={<Users />}
      title="You're not following anyone yet"
      description="Find writers you like and follow them. Their stories will land here."
      action={
        <Button href="/search" variant="secondary" leftIcon={<Compass className="h-4 w-4" />}>
          Explore writers and stories
        </Button>
      }
    />
  );

  return (
    <div className="container-page py-8 sm:py-10">
      {featured && (
        <section aria-labelledby="featured-heading" className="mb-10 animate-in">
          <h1 id="featured-heading" className="sr-only">
            Featured story
          </h1>
          <PostCard post={featured} variant="featured" priority />
        </section>
      )}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label="Stories">
          <Suspense fallback={<Skeleton className="h-24 w-full" />}>
            <FeedTabs tab={tab} category={category} className="mb-6" />
          </Suspense>
          {tab === "latest" && latest ? (
            <Feed key={`latest-${category}`} params={feedParams} initialPosts={latest.posts} initialHasMore={latest.hasMore} initialTotal={latest.total} pageSize={PAGE_SIZE} />
          ) : (
            <Feed key={`${tab}-${category}`} params={feedParams} pageSize={PAGE_SIZE} emptyState={tab === "following" ? followingEmpty : undefined} />
          )}
        </section>

        <Suspense fallback={<SidebarSkeleton />}>
          <Sidebar />
        </Suspense>
      </div>
    </div>
  );
}
