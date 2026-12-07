import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Bookmark, Compass, History } from "lucide-react";
import dbConnect from "@/libs/dbConn";
import { getCurrentUser } from "@/libs/auth";
import { timeAgo } from "@/libs/utils";
import User from "@/models/user";
import "@/models/post";
import type { LeanPost, LeanReadingHistoryEntry, LeanUserWithLibrary } from "@/libs/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/Tabs";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PostCard, toPostCardData } from "../components/post/PostCard";
import { BookmarkButton } from "../components/post/BookmarkButton";

export const metadata: Metadata = { title: "Your library" };

const POST_FIELDS = "title description thumbnail coverAlt tags category readingTime views likes comments publishedAt createdAt createdUser status visible";

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const me = await getCurrentUser();
  if (!me) return redirect("/signin?next=/library");

  await dbConnect();
  const user = await User.findById(me._id)
    .select("bookmarks readingHistory")
    .populate({ path: "bookmarks", select: POST_FIELDS, populate: { path: "createdUser", select: "firstName lastName avatar" } })
    .populate({ path: "readingHistory.post", select: POST_FIELDS, populate: { path: "createdUser", select: "firstName lastName avatar" } })
    .lean<LeanUserWithLibrary>();

  const bookmarks: LeanPost[] = (user?.bookmarks ?? [])
    .filter((p): p is LeanPost => !!p && p.status === "published")
    .reverse();
  const history: LeanReadingHistoryEntry<LeanPost>[] = (user?.readingHistory ?? [])
    .filter((h): h is LeanReadingHistoryEntry<LeanPost> => !!h?.post && h.post.status === "published")
    .sort((a, b) => new Date(b.readAt).getTime() - new Date(a.readAt).getTime());

  const requested = (await searchParams).tab;
  const initialTab = requested === "history" ? "history" : "bookmarks";

  return (
    <div className="container-page py-8 animate-in">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold">Your library</h1>
        <p className="mt-1 text-sm text-fg-muted">Stories you saved and the ones you&apos;ve read recently.</p>
      </header>

      <Tabs defaultValue={initialTab}>
        <TabsList aria-label="Library">
          <TabsTrigger value="bookmarks">
            <Bookmark className="h-4 w-4" /> Bookmarks <Badge tone="neutral">{bookmarks.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="h-4 w-4" /> Reading history <Badge tone="neutral">{history.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bookmarks">
          {bookmarks.length === 0 ? (
            <EmptyState
              icon={<Bookmark />}
              title="No saved stories yet"
              description="Tap the bookmark on any story to keep it here for later."
              action={
                <Button href="/home" leftIcon={<Compass className="h-4 w-4" />}>
                  Explore stories
                </Button>
              }
            />
          ) : (
            <div className="surface-card divide-y divide-edge px-5">
              {bookmarks.map((p) => (
                <PostCard
                  key={String(p._id)}
                  post={toPostCardData(p)}
                  variant="list"
                  actions={<BookmarkButton postId={String(p._id)} initialBookmarked isLoggedIn size="sm" />}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history">
          {history.length === 0 ? (
            <EmptyState
              icon={<History />}
              title="Nothing read yet"
              description="Stories you finish will be listed here so you can find them again."
              action={
                <Button href="/home" variant="outline" leftIcon={<Compass className="h-4 w-4" />}>
                  Find something to read
                </Button>
              }
            />
          ) : (
            <ol className="surface-card divide-y divide-edge px-5">
              {history.map((h) => (
                <li key={`${h.post._id}-${new Date(h.readAt).getTime()}`} className="py-4">
                  <p className="mb-2 text-xs text-fg-muted">Read {timeAgo(h.readAt)}</p>
                  <PostCard post={toPostCardData(h.post)} variant="compact" />
                </li>
              ))}
            </ol>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
