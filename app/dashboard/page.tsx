import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpenCheck, Eye, FileText, Heart, MessageCircle, Users } from "lucide-react";
import { getCurrentUser } from "@/libs/auth";
import { formatCompact } from "@/libs/utils";
import { StatCard } from "../components/dashboard/StatCard";
import { LikesOverTimeChart, PublishingActivityChart, ViewsByPostBarChart } from "../components/dashboard/charts";
import { CommentsModeration } from "../components/dashboard/CommentsModeration";
import { followerCount, likesOverTime, loadComments, loadPosts, publishingActivity, summarize, toPostRow, viewsByPost } from "../components/dashboard/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";

export const dynamic = "force-dynamic";

export default async function DashboardOverview() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/dashboard");

  const [posts, comments, followers] = await Promise.all([loadPosts(user._id), loadComments(user._id, 6), followerCount(user._id)]);
  const totals = summarize(posts);
  const readRate = totals.views > 0 ? Math.round((totals.reads / totals.views) * 100) : 0;
  const recent = posts.slice(0, 5).map(toPostRow);

  return (
    <div className="space-y-8 animate-in">
      <header>
        <h1 className="text-3xl font-semibold">Overview</h1>
        <p className="mt-1 text-sm text-fg-muted">How your stories are doing, at a glance.</p>
      </header>

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <StatCard label="Views" value={totals.views} icon={<Eye />} hint={`${readRate}% read to the end`} />
        <StatCard label="Reads" value={totals.reads} icon={<BookOpenCheck />} hint="Readers who finished a story" />
        <StatCard label="Likes" value={totals.likes} icon={<Heart />} hint={`${formatCompact(totals.bookmarks)} saved to libraries`} />
        <StatCard label="Comments" value={totals.comments} icon={<MessageCircle />} hint="Across all your stories" />
        <StatCard label="Followers" value={followers} icon={<Users />} hint="People following you" />
        <StatCard
          label="Stories"
          value={totals.posts}
          icon={<FileText />}
          hint={`${totals.published} published · ${totals.drafts} drafts${totals.scheduled ? ` · ${totals.scheduled} scheduled` : ""}`}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Views by story</CardTitle>
            <CardDescription>Your most-viewed stories, with how many readers finished them.</CardDescription>
          </CardHeader>
          <CardContent>
            <ViewsByPostBarChart data={viewsByPost(posts)} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Likes, last 30 days</CardTitle>
            <CardDescription>Daily likes across all of your stories.</CardDescription>
          </CardHeader>
          <CardContent>
            <LikesOverTimeChart data={likesOverTime(posts)} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Publishing activity</CardTitle>
            <CardDescription>Stories published per month over the last year.</CardDescription>
          </CardHeader>
          <CardContent>
            <PublishingActivityChart data={publishingActivity(posts)} />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent stories</CardTitle>
              <CardDescription>Your latest work, including drafts.</CardDescription>
            </div>
            <Button href="/dashboard/posts" variant="ghost" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
              All posts
            </Button>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <EmptyState compact icon={<FileText />} title="No stories yet" action={<Button href="/post">Write your first story</Button>} />
            ) : (
              <ul className="divide-y divide-edge">
                {recent.map((p) => (
                  <li key={p._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <Link href={`/dashboard/posts/${p._id}`} className="line-clamp-1 text-sm font-medium hover:underline underline-offset-4">
                        {p.title}
                      </Link>
                      <p className="text-xs text-fg-muted">
                        {formatCompact(p.views)} views · {formatCompact(p.likesCount)} likes · {formatCompact(p.commentsCount)} comments
                      </p>
                    </div>
                    <Badge tone={p.status === "published" ? "success" : p.status === "draft" ? "warning" : "info"} dot>
                      {p.status === "published" ? "Published" : p.status === "draft" ? "Draft" : "Scheduled"}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent comments</CardTitle>
              <CardDescription>What readers are saying.</CardDescription>
            </div>
            <Button href="/dashboard/comments" variant="ghost" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Moderate
            </Button>
          </CardHeader>
          <CardContent>
            <CommentsModeration comments={comments} compact />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
