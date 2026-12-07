import Link from "next/link";
import { ArrowRight, PenLine, TrendingUp } from "lucide-react";
import dbConnect from "@/libs/dbConn";
import { getCurrentUser } from "@/libs/auth";
import { fullName } from "@/libs/utils";
import Post from "@/models/post";
import User from "@/models/user";
import type { LeanPost, LeanUser } from "@/libs/types";
import { Tag } from "../ui/Badge";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { FollowButton } from "../post/FollowButton";
import { PostCard, toPostCardData } from "../post/PostCard";

const PUBLIC = { status: "published", visible: "public" } as const;

async function loadSidebar() {
  await dbConnect();
  const me = await getCurrentUser();
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [tags, topWeek, authorsAgg] = await Promise.all([
    Post.aggregate([
      { $match: { ...PUBLIC, tags: { $exists: true, $ne: [] } } },
      { $unwind: "$tags" },
      { $group: { _id: "$tags", count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 12 },
    ]),
    Post.find({ ...PUBLIC, publishedAt: { $gte: since } })
      .sort({ views: -1, publishedAt: -1 })
      .limit(4)
      .select("title thumbnail readingTime createdUser publishedAt")
      .populate({ path: "createdUser", select: "firstName lastName avatar" })
      .lean<LeanPost[]>(),
    Post.aggregate([
      { $match: PUBLIC },
      { $group: { _id: "$createdUser", posts: { $sum: 1 }, views: { $sum: "$views" } } },
      { $sort: { posts: -1, views: -1 } },
      { $limit: 12 },
    ]),
  ]);

  const exclude = new Set<string>([me?._id ?? "", ...(me?.following ?? [])]);
  const candidateIds = authorsAgg.map((a) => String(a._id)).filter((id) => !exclude.has(id)).slice(0, 4);
  const users = candidateIds.length
    ? await User.find({ _id: { $in: candidateIds } }).select("firstName lastName avatar profession followers").lean<LeanUser[]>()
    : [];
  const countById = new Map(authorsAgg.map((a) => [String(a._id), a.posts as number]));
  const authors = users
    .map((u) => ({
      _id: String(u._id),
      firstName: u.firstName,
      lastName: u.lastName,
      avatar: u.avatar ?? "",
      profession: u.profession ?? "",
      posts: countById.get(String(u._id)) ?? 0,
      followers: Array.isArray(u.followers) ? u.followers.length : 0,
    }))
    .sort((a, b) => b.posts - a.posts);

  return { me, tags: tags as { _id: string; count: number }[], topWeek: topWeek.map(toPostCardData), authors };
}

function SidebarSection({ title, icon, action, children }: { title: string; icon?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="surface-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="inline-flex items-center gap-2 font-sans text-sm font-semibold tracking-normal text-fg [&>svg]:h-4 [&>svg]:w-4 [&>svg]:text-accent">
          {icon}
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export async function Sidebar() {
  const { me, tags, topWeek, authors } = await loadSidebar();

  return (
    <aside className="space-y-5" aria-label="Discover">
      {!me && (
        <section className="rounded-xl bg-accent p-5 text-accent-fg shadow-sm">
          <h2 className="font-serif text-xl font-semibold tracking-tight">Write on Belogoo</h2>
          <p className="mt-1.5 text-sm opacity-90">A calm editor, a reading experience your readers will love, and a dashboard to see how it lands.</p>
          <Button href="/signup" variant="secondary" size="sm" className="mt-4 bg-surface text-fg hover:bg-raised" rightIcon={<ArrowRight className="h-4 w-4" />}>
            Get started
          </Button>
        </section>
      )}

      {topWeek.length > 0 && (
        <SidebarSection title="Top this week" icon={<TrendingUp />} action={<Link href="/search?sort=trending" className="text-xs font-medium text-accent hover:underline">See all</Link>}>
          <ol className="space-y-4">
            {topWeek.map((p, i) => (
              <li key={p._id} className="flex gap-3">
                <span className="w-5 shrink-0 pt-0.5 font-serif text-lg font-semibold leading-none text-fg-subtle" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <PostCard post={p} variant="compact" className="flex-1" />
              </li>
            ))}
          </ol>
        </SidebarSection>
      )}

      {tags.length > 0 && (
        <SidebarSection title="Trending tags">
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <Tag key={t._id} tag={t._id} />
            ))}
          </div>
        </SidebarSection>
      )}

      {authors.length > 0 && (
        <SidebarSection title={me ? "Writers to follow" : "Popular writers"}>
          <ul className="space-y-4">
            {authors.map((a) => (
              <li key={a._id} className="flex items-center gap-3">
                <Link href={`/author/${a._id}`} className="shrink-0 rounded-full">
                  <Avatar src={a.avatar} firstName={a.firstName} lastName={a.lastName} size="md" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/author/${a._id}`} className="block truncate text-sm font-medium text-fg hover:underline">
                    {fullName(a.firstName, a.lastName)}
                  </Link>
                  <p className="truncate text-xs text-fg-muted">
                    {a.profession ? `${a.profession} · ` : ""}
                    {a.posts} {a.posts === 1 ? "story" : "stories"}
                  </p>
                </div>
                <FollowButton userId={a._id} initialFollowing={false} isLoggedIn={!!me} size="xs" className="min-w-0" />
              </li>
            ))}
          </ul>
        </SidebarSection>
      )}

      {me && (
        <section className="rounded-xl border border-dashed border-edge-strong p-5">
          <h2 className="inline-flex items-center gap-2 font-sans text-sm font-semibold tracking-normal">
            <PenLine className="h-4 w-4 text-accent" /> Got something to say?
          </h2>
          <p className="mt-1.5 text-sm text-fg-muted">Your next story is one click away.</p>
          <Button href="/post" size="sm" className="mt-3">
            Write a story
          </Button>
        </section>
      )}
    </aside>
  );
}

export default Sidebar;
