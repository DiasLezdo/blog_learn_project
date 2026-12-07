import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Lock, Pencil } from "lucide-react";
import dbConnect from "@/libs/dbConn";
import { getCurrentUser } from "@/libs/auth";
import { publishDuePosts } from "@/libs/posts";
import { sanitizeHtml } from "@/libs/sanitize";
import { highlightCodeBlocks } from "@/libs/highlight";
import { absoluteUrl, extractHeadings, formatDate, fullName, isValidObjectId, truncate } from "@/libs/utils";
import Post from "@/models/post";
import User from "@/models/user";
import { isPopulatedUser, type LeanComment, type LeanLike, type LeanPost } from "@/libs/types";
import { Avatar } from "@/app/components/ui/Avatar";
import { Badge, Tag } from "@/app/components/ui/Badge";
import { Button } from "@/app/components/ui/Button";
import { toPostCardData } from "@/app/components/post/PostCard";
import { ReadingProgress } from "@/app/components/article/ReadingProgress";
import { TableOfContentsInline, TableOfContentsRail } from "@/app/components/article/TableOfContents";
import { ArticleBody } from "@/app/components/article/ArticleBody";
import { ActionBar } from "@/app/components/article/ActionBar";
import { AuthorCard } from "@/app/components/article/AuthorCard";
import { RelatedPosts } from "@/app/components/article/RelatedPosts";
import { Comments, type CommentData } from "@/app/components/article/Comments";
import { ViewTracker } from "@/app/components/article/ViewTracker";

interface Props {
  params: Promise<{ id: string }>;
}

async function loadPost(id: string) {
  if (!isValidObjectId(id)) return null;
  await dbConnect();
  await publishDuePosts();
  // Ensure User model is registered for populate
  void User;
  return Post.findById(id)
    .populate({ path: "createdUser", select: "firstName lastName avatar bio profession socialLinks followers" })
    .populate({ path: "comments.user", select: "firstName lastName avatar profession" })
    .lean<LeanPost>();
}

function canView(post: LeanPost, viewer: { _id: string; role: number } | null) {
  const isOwner = !!viewer && String(post.createdUser?._id ?? post.createdUser) === viewer._id;
  const isAdmin = !!viewer && viewer.role === 1;
  if (post.status !== "published") return isOwner || isAdmin;
  if (post.visible === "private") return isOwner || isAdmin;
  return true;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = await loadPost(id);
  if (!post) return { title: "Story not found" };
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || truncate(post.description || "", 160);
  const url = absoluteUrl(`/home/${id}`);
  const image = post.thumbnail || "/favicon/freepik__the-style-is-candid-image-photography-with-natural__70521.png";
  const author = isPopulatedUser(post.createdUser) ? fullName(post.createdUser.firstName, post.createdUser.lastName) : undefined;
  const isPublic = post.status === "published" && post.visible === "public";
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: isPublic ? undefined : { index: false, follow: false },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: "Belogoo",
      publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
      modifiedTime: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
      authors: author ? [author] : undefined,
      tags: post.tags,
      images: [{ url: image, width: 1200, height: 630, alt: post.coverAlt || title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { id } = await params;
  const [post, viewer] = await Promise.all([loadPost(id), getCurrentUser()]);
  if (!post || !canView(post, viewer)) notFound();

  const author = isPopulatedUser(post.createdUser) ? post.createdUser : null;
  const authorId = String(author?._id ?? post.createdUser);
  const isOwner = !!viewer && viewer._id === authorId;
  const isLoggedIn = !!viewer;

  const safeHtml = sanitizeHtml(highlightCodeBlocks(post.content));
  const { html, headings } = extractHeadings(safeHtml);

  const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
  const liked = !!viewer && (post.likes ?? []).some((l: LeanLike) => String(l.user) === viewer._id);
  const bookmarked = !!viewer && viewer.bookmarks.includes(String(post._id));
  const isFollowing = !!viewer && viewer.following.includes(authorId);

  const comments: CommentData[] = (post.comments ?? []).map((c: LeanComment) => ({
    _id: String(c._id),
    text: c.text,
    parent: c.parent ? String(c.parent) : null,
    createdAt: new Date(c.createdAt).toISOString(),
    user:
      isPopulatedUser(c.user)
        ? { _id: String(c.user._id), firstName: c.user.firstName, lastName: c.user.lastName, avatar: c.user.avatar, profession: c.user.profession }
        : null,
  }));

  // Related + more from author (public, published only)
  const publicFilter = { status: "published", visible: "public", _id: { $ne: post._id } };
  const relatedOr: Record<string, unknown>[] = [];
  if (post.category) relatedOr.push({ category: post.category });
  if (post.tags?.length) relatedOr.push({ tags: { $in: post.tags } });
  const [relatedRaw, moreRaw, authorPostsCount] = await Promise.all([
    relatedOr.length
      ? Post.find({ ...publicFilter, $or: relatedOr })
          .sort({ publishedAt: -1, createdAt: -1 })
          .limit(3)
          .select("title description thumbnail coverAlt tags category readingTime views likes comments publishedAt createdAt createdUser")
          .populate({ path: "createdUser", select: "firstName lastName avatar" })
          .lean<LeanPost[]>()
      : Promise.resolve([] as LeanPost[]),
    Post.find({ ...publicFilter, createdUser: authorId })
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(4)
      .select("title description thumbnail coverAlt tags category readingTime views likes comments publishedAt createdAt createdUser")
      .populate({ path: "createdUser", select: "firstName lastName avatar" })
      .lean<LeanPost[]>(),
    Post.countDocuments({ status: "published", visible: "public", createdUser: authorId }),
  ]);
  const related = relatedRaw.map(toPostCardData);
  const relatedIds = new Set(related.map((p) => p._id));
  const moreFromAuthor = moreRaw.map(toPostCardData).filter((p) => !relatedIds.has(p._id)).slice(0, 3);

  const url = absoluteUrl(`/home/${id}`);
  const published = post.publishedAt ?? post.createdAt;
  const updatedLater = post.updatedAt && published && new Date(post.updatedAt).getTime() - new Date(published).getTime() > 86_400_000;
  const authorName = author ? fullName(author.firstName, author.lastName) : "Unknown author";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seoDescription || post.description,
    image: post.thumbnail ? [post.thumbnail] : undefined,
    datePublished: published ? new Date(published).toISOString() : undefined,
    dateModified: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
    author: author ? { "@type": "Person", name: authorName, url: absoluteUrl(`/author/${authorId}`) } : undefined,
    publisher: { "@type": "Organization", name: "Belogoo" },
    mainEntityOfPage: url,
    keywords: post.tags?.join(", "),
    wordCount: undefined,
  };

  const actionBarProps = {
    postId: String(post._id),
    url,
    title: post.title,
    liked,
    likesCount,
    bookmarked,
    commentsCount: comments.length,
    isLoggedIn,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ReadingProgress />
      <ViewTracker postId={String(post._id)} />

      <div className="container-page pb-24 pt-8 sm:pt-12 lg:pb-16">
        <div className="xl:grid xl:grid-cols-[14rem_minmax(0,1fr)_14rem] xl:gap-10">
          {/* Left rail: TOC */}
          <div className="order-1 hidden xl:block">
            <TableOfContentsRail headings={headings} />
          </div>

          <article className="order-2 mx-auto w-full max-w-prose animate-in">
            {/* Status notice for owners/admins */}
            {(post.status !== "published" || post.visible !== "public") && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm">
                <span className="inline-flex items-center gap-2 text-fg">
                  <Lock className="h-4 w-4 text-warning" aria-hidden />
                  {post.status === "draft" && "This is a draft. Only you can see it."}
                  {post.status === "scheduled" && `Scheduled to publish ${formatDate(post.scheduledAt, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}.`}
                  {post.status === "published" && post.visible === "private" && "This story is private. Only you can see it."}
                  {post.status === "published" && post.visible === "unlisted" && "This story is unlisted. Anyone with the link can read it."}
                </span>
                {isOwner && (
                  <Button href={`/home/${id}/edit`} size="xs" variant="outline" leftIcon={<Pencil className="h-3.5 w-3.5" />}>
                    Edit
                  </Button>
                )}
              </div>
            )}

            <header>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {post.category && (
                  <Link href={`/search?category=${encodeURIComponent(post.category)}`}>
                    <Badge tone="accent">{post.category}</Badge>
                  </Link>
                )}
                {(post.tags ?? []).slice(0, 3).map((t: string) => (
                  <Tag key={t} tag={t} />
                ))}
              </div>
              <h1 className="text-balance text-3xl font-semibold leading-[1.15] sm:text-4xl lg:text-5xl">{post.title}</h1>
              {post.subtitle && <p className="mt-4 font-serif text-xl leading-relaxed text-fg-muted sm:text-2xl">{post.subtitle}</p>}

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Link href={`/author/${authorId}`} className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                    <Avatar src={author?.avatar} firstName={author?.firstName} lastName={author?.lastName} size="lg" />
                  </Link>
                  <div className="min-w-0 text-sm">
                    <p className="font-medium text-fg">
                      <Link href={`/author/${authorId}`} className="hover:underline underline-offset-4">
                        {authorName}
                      </Link>
                      {author?.profession && <span className="text-fg-muted"> · {author.profession}</span>}
                    </p>
                    <p className="flex flex-wrap items-center gap-x-2 text-fg-muted">
                      <time dateTime={published ? new Date(published).toISOString() : undefined}>{formatDate(published)}</time>
                      {updatedLater && <span className="text-fg-subtle">· Updated {formatDate(post.updatedAt)}</span>}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden /> {post.readingTime ?? 1} min read
                      </span>
                    </p>
                  </div>
                </div>
                {isOwner && post.status === "published" && post.visible === "public" && (
                  <Button href={`/home/${id}/edit`} size="sm" variant="outline" leftIcon={<Pencil className="h-4 w-4" />}>
                    Edit
                  </Button>
                )}
              </div>
            </header>

            {post.thumbnail && (
              <figure className="mt-8">
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-raised">
                  <Image src={post.thumbnail} alt={post.coverAlt || ""} fill priority sizes="(max-width: 768px) 100vw, 720px" className="object-cover" />
                </div>
                {post.coverAlt && <figcaption className="mt-2 text-center font-sans text-xs text-fg-muted">{post.coverAlt}</figcaption>}
              </figure>
            )}

            <div className="mt-8 border-y border-edge py-3">
              <ActionBar {...actionBarProps} showReaderControls />
            </div>

            <div className="mt-8">
              <TableOfContentsInline headings={headings} />
              <ArticleBody html={html} />
            </div>

            {post.tags?.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-edge pt-6">
                <span className="mr-1 font-sans text-xs font-semibold uppercase tracking-wider text-fg-subtle">Tagged</span>
                {post.tags.map((t: string) => (
                  <Tag key={t} tag={t} size="md" />
                ))}
              </div>
            )}

            <div className="mt-8 border-y border-edge py-3">
              <ActionBar {...actionBarProps} sticky />
            </div>

            <div className="mt-10">
              {author && (
                <AuthorCard
                  author={{
                    _id: authorId,
                    firstName: author.firstName,
                    lastName: author.lastName,
                    avatar: author.avatar,
                    bio: author.bio,
                    profession: author.profession,
                    socialLinks: author.socialLinks,
                    followersCount: Array.isArray(author.followers) ? author.followers.length : 0,
                    postsCount: authorPostsCount,
                  }}
                  isFollowing={isFollowing}
                  isLoggedIn={isLoggedIn}
                  isSelf={isOwner}
                />
              )}
            </div>

            <Comments postId={String(post._id)} postOwnerId={authorId} initialComments={comments} currentUser={viewer ? { _id: viewer._id, firstName: viewer.firstName, lastName: viewer.lastName, avatar: viewer.avatar, role: viewer.role } : null} />
          </article>

          <div className="order-3 hidden xl:block" aria-hidden />
        </div>

        <div className="mx-auto max-w-5xl">
          <RelatedPosts title="Related stories" posts={related} moreHref={post.category ? `/search?category=${encodeURIComponent(post.category)}` : "/search"} moreLabel="Explore more" />
          <RelatedPosts title={`More from ${author?.firstName ?? "this author"}`} posts={moreFromAuthor} moreHref={`/author/${authorId}`} moreLabel="View profile" />
        </div>
      </div>
    </>
  );
}
