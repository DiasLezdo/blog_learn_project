import Link from "next/link";
import { ArrowRight, FileText, MessageCircle, MessageSquareText, Users } from "lucide-react";
import dbConnect from "@/libs/dbConn";
import { formatCompact, formatDate, fullName, timeAgo, truncate } from "@/libs/utils";
import Post from "@/models/post";
import User from "@/models/user";
import FeedBack from "@/models/feedback";
import { isPopulatedUser, type LeanFeedback, type LeanPost, type LeanUser } from "@/libs/types";
import { StatCard } from "../components/dashboard/StatCard";
import { PublishingActivityChart } from "../components/dashboard/charts";
import { publishingActivity } from "../components/dashboard/data";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/Card";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  await dbConnect();
  const [users, postsByStatus, commentAgg, feedbackCount, recentPosts, recentUsers, recentFeedback, allPostDates] = await Promise.all([
    User.countDocuments(),
    Post.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    Post.aggregate([{ $project: { n: { $size: { $ifNull: ["$comments", []] } } } }, { $group: { _id: null, total: { $sum: "$n" } } }]),
    FeedBack.countDocuments(),
    Post.find().sort({ createdAt: -1 }).limit(6).select("title status createdAt views createdUser").populate({ path: "createdUser", select: "firstName lastName" }).lean<LeanPost[]>(),
    User.find().sort({ createdAt: -1 }).limit(6).select("firstName lastName email avatar role verify createdAt").lean<LeanUser[]>(),
    FeedBack.find().sort({ createdAt: -1 }).limit(4).lean<LeanFeedback[]>(),
    Post.find().select("createdAt publishedAt").lean<LeanPost[]>(),
  ]);

  const status: Record<string, number> = {};
  let totalPosts = 0;
  for (const s of postsByStatus) {
    status[s._id ?? "published"] = s.n;
    totalPosts += s.n;
  }
  const comments = commentAgg[0]?.total ?? 0;

  return (
    <div className="space-y-8 animate-in">
      <header>
        <h1 className="text-3xl font-semibold">Admin overview</h1>
        <p className="mt-1 text-sm text-fg-muted">Site-wide numbers and the latest activity.</p>
      </header>

      <section aria-label="Site totals" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Users" value={users} icon={<Users />} />
        <StatCard
          label="Stories"
          value={totalPosts}
          icon={<FileText />}
          hint={`${status.published ?? 0} published · ${status.draft ?? 0} drafts · ${status.scheduled ?? 0} scheduled`}
        />
        <StatCard label="Comments" value={comments} icon={<MessageCircle />} />
        <StatCard label="Feedback" value={feedbackCount} icon={<MessageSquareText />} />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Publishing activity</CardTitle>
          <CardDescription>Stories published across the whole site, per month.</CardDescription>
        </CardHeader>
        <CardContent>
          <PublishingActivityChart data={publishingActivity(allPostDates)} />
        </CardContent>
      </Card>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Latest stories</CardTitle>
              <CardDescription>Most recently created, any status.</CardDescription>
            </div>
            <Button href="/admin/posts" variant="ghost" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
              All posts
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-edge">
              {recentPosts.map((p) => (
                <li key={String(p._id)} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <Link href={`/dashboard/posts/${p._id}`} className="line-clamp-1 text-sm font-medium hover:underline underline-offset-4">
                      {p.title}
                    </Link>
                    <p className="text-xs text-fg-muted">
                      {isPopulatedUser(p.createdUser) ? fullName(p.createdUser.firstName, p.createdUser.lastName) : "Unknown"} · {timeAgo(p.createdAt)} · {formatCompact(p.views ?? 0)} views
                    </p>
                  </div>
                  <Badge tone={p.status === "draft" ? "warning" : p.status === "scheduled" ? "info" : "success"} dot>
                    {p.status ?? "published"}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>New users</CardTitle>
              <CardDescription>Most recent sign-ups.</CardDescription>
            </div>
            <Button href="/admin/users" variant="ghost" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
              All users
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-edge">
              {recentUsers.map((u) => (
                <li key={String(u._id)} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Avatar src={u.avatar} firstName={u.firstName} lastName={u.lastName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/author/${u._id}`} className="line-clamp-1 text-sm font-medium hover:underline underline-offset-4">
                      {fullName(u.firstName, u.lastName)}
                    </Link>
                    <p className="truncate text-xs text-fg-muted">
                      {u.email} · joined {formatDate(u.createdAt)}
                    </p>
                  </div>
                  {u.role === 1 && <Badge tone="accent">Admin</Badge>}
                  {!u.verify && <Badge tone="warning">Unverified</Badge>}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Latest feedback</CardTitle>
              <CardDescription>Messages from the contact form.</CardDescription>
            </div>
            <Button href="/admin/feedbacks" variant="ghost" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
              All feedback
            </Button>
          </CardHeader>
          <CardContent>
            {recentFeedback.length === 0 ? (
              <p className="text-sm text-fg-muted">No feedback yet.</p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {recentFeedback.map((f) => (
                  <li key={String(f._id)} className="rounded-lg border border-edge bg-raised/40 p-4">
                    <p className="text-sm font-medium">{f.subject || "No subject"}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-fg-muted">{truncate(f.message ?? "", 160)}</p>
                    <p className="mt-2 text-xs text-fg-subtle">
                      {f.email} · {timeAgo(f.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
