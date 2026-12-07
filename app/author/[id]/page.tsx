import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, PenLine } from "lucide-react";
import dbConnect from "@/libs/dbConn";
import { getCurrentUser } from "@/libs/auth";
import { publishDuePosts } from "@/libs/posts";
import { fullName, isValidObjectId, truncate } from "@/libs/utils";
import User from "@/models/user";
import Post from "@/models/post";
import type { LeanPost, LeanUser } from "@/libs/types";
import { ProfileHeader } from "@/app/components/profile/ProfileHeader";
import { FollowButton } from "@/app/components/post/FollowButton";
import { PostCard, toPostCardData } from "@/app/components/post/PostCard";
import { EmptyState } from "@/app/components/ui/EmptyState";
import { Button } from "@/app/components/ui/Button";

const PAGE_SIZE = 12;

const PUBLIC = { status: "published", visible: "public" } as const;

async function loadAuthor(id: string) {
  if (!isValidObjectId(id)) return null;
  await dbConnect();
  return User.findById(id).select("firstName lastName username profession bio avatar socialLinks followers").lean<LeanUser>();
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const author = await loadAuthor(id);
  if (!author) return { title: "Author not found" };
  const name = fullName(author.firstName, author.lastName);
  const description = author.bio && author.bio !== "No Bio" ? truncate(author.bio, 150) : `Stories by ${name} on Belogoo.`;
  return {
    title: name,
    description,
    openGraph: { title: `${name} · Belogoo`, description, type: "profile", images: author.avatar ? [{ url: author.avatar }] : undefined },
  };
}

export default async function AuthorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const author = await loadAuthor(id);
  if (!author) notFound();

  await publishDuePosts();
  const page = Math.max(1, parseInt((await searchParams).page || "1", 10) || 1);
  const filter = { createdUser: id, ...PUBLIC };

  const [me, posts, total] = await Promise.all([
    getCurrentUser(),
    Post.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .select("title description thumbnail coverAlt tags category readingTime views likes comments publishedAt createdAt")
      .lean<LeanPost[]>(),
    Post.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > totalPages && total > 0) notFound();

  const isSelf = !!me && me._id === id;
  const following = !!me && me.following.includes(id);
  const followers = Array.isArray(author.followers) ? author.followers.length : 0;
  const card = { _id: id, firstName: author.firstName, lastName: author.lastName, avatar: author.avatar };
  const name = fullName(author.firstName, author.lastName);

  return (
    <div className="container-page py-8 animate-in">
      <ProfileHeader
        firstName={author.firstName}
        lastName={author.lastName}
        username={author.username}
        profession={author.profession}
        bio={author.bio}
        avatar={author.avatar}
        socialLinks={author.socialLinks}
        stats={[
          { label: "stories", value: total },
          { label: "followers", value: followers },
        ]}
        actions={<FollowButton userId={id} initialFollowing={following} isLoggedIn={!!me} isSelf={isSelf} size="md" />}
      />

      <section className="mt-10" aria-labelledby="author-stories">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 id="author-stories" className="text-xl font-semibold sm:text-2xl">
            Stories by {author.firstName}
          </h2>
          {total > 0 && (
            <p className="text-sm text-fg-muted">
              Page {page} of {totalPages}
            </p>
          )}
        </div>

        {posts.length === 0 ? (
          <EmptyState
            icon={<PenLine />}
            title={isSelf ? "You haven't published anything yet" : `${name} hasn't published anything yet`}
            description={isSelf ? "Your public stories will show up here." : "Follow to be notified when they publish."}
            action={isSelf ? <Button href="/post">Write a story</Button> : undefined}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p, i) => (
              <PostCard key={String(p._id)} post={{ ...toPostCardData(p), author: card }} priority={i === 0 && page === 1} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
            <Button
              href={page > 1 ? `/author/${id}?page=${page - 1}` : undefined}
              variant="outline"
              size="sm"
              disabled={page <= 1}
              leftIcon={<ChevronLeft className="h-4 w-4" />}
              aria-disabled={page <= 1}
            >
              Previous
            </Button>
            <span className="px-2 text-sm text-fg-muted tabular-nums">
              {page} / {totalPages}
            </span>
            <Button
              href={page < totalPages ? `/author/${id}?page=${page + 1}` : undefined}
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              rightIcon={<ChevronRight className="h-4 w-4" />}
              aria-disabled={page >= totalPages}
            >
              Next
            </Button>
          </nav>
        )}
      </section>

      {!me && (
        <p className="mt-10 text-center text-sm text-fg-muted">
          <Link href={`/signin?next=/author/${id}`} className="font-medium text-accent hover:underline">
            Sign in
          </Link>{" "}
          to follow {author.firstName} and save their stories.
        </p>
      )}
    </div>
  );
}
