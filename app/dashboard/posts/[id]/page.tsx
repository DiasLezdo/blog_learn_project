import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Bookmark, BookOpenCheck, Clock, Eye, ExternalLink, Heart, History, MessageCircle, Pencil } from "lucide-react";
import dbConnect from "@/libs/dbConn";
import { getCurrentUser } from "@/libs/auth";
import { formatDate, formatDateTime, isValidObjectId } from "@/libs/utils";
import Post from "@/models/post";
import "@/models/user";
import { isPopulatedUser, type LeanComment, type LeanPost } from "@/libs/types";
import { StatCard } from "@/app/components/dashboard/StatCard";
import { LikesOverTimeChart } from "@/app/components/dashboard/charts";
import { CommentsModeration } from "@/app/components/dashboard/CommentsModeration";
import { likesOverTime, toPostRow, type CommentRow } from "@/app/components/dashboard/data";
import { Badge } from "@/app/components/ui/Badge";
import { Button } from "@/app/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/Card";

export const dynamic = "force-dynamic";
export const metadata = { title: "Story analytics · Dashboard" };

export default async function PostAnalyticsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect(`/signin?next=/dashboard/posts/${id}`);

  await dbConnect();
  const raw = await Post.findById(id)
    .select("title subtitle status visible thumbnail category tags views reads likes comments bookmarksCount readingTime createdAt updatedAt publishedAt scheduledAt versions createdUser")
    .populate({ path: "createdUser", select: "firstName lastName email avatar" })
    .populate({ path: "comments.user", select: "firstName lastName avatar" })
    .lean<LeanPost>();
  if (!raw) notFound();
  if (String(raw.createdUser?._id ?? raw.createdUser) !== user._id && user.role !== 1) notFound();

  const post = toPostRow(raw);
  const readRate = post.views > 0 ? Math.round((post.reads / post.views) * 100) : 0;
  const comments: CommentRow[] = (raw.comments ?? [])
    .map((c: LeanComment) => ({
      _id: String(c._id),
      postId: post._id,
      postTitle: post.title,
      text: c.text ?? "",
      parent: c.parent ? String(c.parent) : null,
      createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : new Date().toISOString(),
      user:
        isPopulatedUser(c.user) && c.user.firstName
          ? { _id: String(c.user._id), firstName: c.user.firstName, lastName: c.user.lastName, avatar: c.user.avatar }
          : null,
    }))
    .sort((a: CommentRow, b: CommentRow) => (a.createdAt < b.createdAt ? 1 : -1));

  const statusTone = post.status === "published" ? "success" : post.status === "draft" ? "warning" : "info";

  return (
    <div className="space-y-8 animate-in">
      <Link href="/dashboard/posts" className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All posts
      </Link>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-raised sm:w-56">
          {post.thumbnail && <Image src={post.thumbnail} alt="" fill sizes="224px" className="object-cover" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge tone={statusTone} dot>
              {post.status === "published" ? "Published" : post.status === "draft" ? "Draft" : "Scheduled"}
            </Badge>
            {post.visible !== "public" && <Badge tone="neutral">{post.visible}</Badge>}
            {post.category && <Badge tone="outline">{post.category}</Badge>}
          </div>
          <h1 className="text-2xl font-semibold leading-tight sm:text-3xl">{post.title}</h1>
          <p className="mt-2 text-sm text-fg-muted">
            {post.status === "scheduled" && post.scheduledAt
              ? `Scheduled for ${formatDateTime(post.scheduledAt)}`
              : post.publishedAt
              ? `Published ${formatDate(post.publishedAt)}`
              : `Created ${formatDate(post.createdAt)}`}
            {" · "}Updated {formatDate(post.updatedAt)}
            {user.role === 1 && post.author && <> · by {post.author.firstName} {post.author.lastName ?? ""}</>}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button href={`/home/${post._id}/edit`} size="sm" leftIcon={<Pencil className="h-4 w-4" />}>
              Edit story
            </Button>
            <Button href={`/home/${post._id}`} size="sm" variant="outline" leftIcon={<ExternalLink className="h-4 w-4" />}>
              View
            </Button>
          </div>
        </div>
      </header>

      <section aria-label="Story statistics" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Views" value={post.views} icon={<Eye />} />
        <StatCard label="Reads" value={post.reads} icon={<BookOpenCheck />} hint={`${readRate}% read rate`} />
        <StatCard label="Likes" value={post.likesCount} icon={<Heart />} />
        <StatCard label="Saves" value={post.bookmarksCount} icon={<Bookmark />} />
        <StatCard label="Comments" value={post.commentsCount} icon={<MessageCircle />} />
        <StatCard label="Read time" value={`${post.readingTime} min`} icon={<Clock />} />
        <StatCard label="Versions" value={post.versionsCount} icon={<History />} hint="Saved in history" />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Likes, last 30 days</CardTitle>
          <CardDescription>Daily likes on this story.</CardDescription>
        </CardHeader>
        <CardContent>
          <LikesOverTimeChart data={likesOverTime([raw])} />
        </CardContent>
      </Card>

      <section>
        <h2 className="mb-3 font-sans text-lg font-semibold tracking-normal">Comments ({comments.length})</h2>
        <CommentsModeration comments={comments} title={post.title} />
      </section>
    </div>
  );
}
