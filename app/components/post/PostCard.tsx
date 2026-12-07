import Image from "next/image";
import Link from "next/link";
import { Clock, Eye, Heart, MessageCircle } from "lucide-react";
import { cn, formatCompact, formatDate, fullName, truncate } from "@/libs/utils";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { isPopulatedUser, type LeanPost } from "@/libs/types";

/** Lean post, or an already-shaped object (e.g. from the search API). */
export type PostCardInput = Partial<Omit<LeanPost, "_id">> & { _id: unknown; likesCount?: number; commentsCount?: number };

export interface PostCardAuthor {
  _id: string;
  firstName: string;
  lastName?: string;
  avatar?: string;
}

export interface PostCardData {
  _id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  coverAlt?: string;
  tags?: string[];
  category?: string;
  readingTime?: number;
  publishedAt?: string | Date | null;
  createdAt?: string | Date;
  author?: PostCardAuthor | null;
  likesCount?: number;
  commentsCount?: number;
  views?: number;
  status?: "draft" | "published" | "scheduled";
  visible?: "public" | "private" | "unlisted";
}

export type PostCardVariant = "grid" | "list" | "featured" | "compact";

export interface PostCardProps {
  post: PostCardData;
  variant?: PostCardVariant;
  /** Show draft/scheduled/private badges (author-facing lists). */
  showStatus?: boolean;
  /** Extra actions rendered in the footer (e.g. Edit). */
  actions?: React.ReactNode;
  href?: string;
  priority?: boolean;
  className?: string;
}

/** Serialize a lean Mongoose post (with populated createdUser) into PostCardData. */
export function toPostCardData(p: PostCardInput): PostCardData {
  const u = p?.createdUser;
  return {
    _id: String(p._id),
    title: p.title ?? "",
    description: p.description ?? "",
    thumbnail: p.thumbnail ?? "",
    coverAlt: p.coverAlt ?? "",
    tags: p.tags ?? [],
    category: p.category ?? "",
    readingTime: p.readingTime ?? 1,
    publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : null,
    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : undefined,
    author:
      isPopulatedUser(u) && u.firstName
        ? { _id: String(u._id), firstName: u.firstName, lastName: u.lastName, avatar: u.avatar }
        : null,
    likesCount: Array.isArray(p.likes) ? p.likes.length : p.likesCount ?? 0,
    commentsCount: Array.isArray(p.comments) ? p.comments.length : p.commentsCount ?? 0,
    views: p.views ?? 0,
    status: p.status,
    visible: p.visible,
  };
}

function StatusBadges({ post }: { post: PostCardData }) {
  return (
    <>
      {post.status === "draft" && <Badge tone="warning">Draft</Badge>}
      {post.status === "scheduled" && <Badge tone="info">Scheduled</Badge>}
      {post.visible === "private" && <Badge tone="neutral">Private</Badge>}
      {post.visible === "unlisted" && <Badge tone="neutral">Unlisted</Badge>}
    </>
  );
}

function Meta({ post, className }: { post: PostCardData; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted", className)}>
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3.5 w-3.5" aria-hidden /> {post.readingTime ?? 1} min read
      </span>
      {(post.likesCount ?? 0) > 0 && (
        <span className="inline-flex items-center gap-1">
          <Heart className="h-3.5 w-3.5" aria-hidden /> {formatCompact(post.likesCount)}
        </span>
      )}
      {(post.commentsCount ?? 0) > 0 && (
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="h-3.5 w-3.5" aria-hidden /> {formatCompact(post.commentsCount)}
        </span>
      )}
      {(post.views ?? 0) > 0 && (
        <span className="inline-flex items-center gap-1">
          <Eye className="h-3.5 w-3.5" aria-hidden /> {formatCompact(post.views)}
        </span>
      )}
    </div>
  );
}

function AuthorLine({ post }: { post: PostCardData }) {
  const date = formatDate(post.publishedAt ?? post.createdAt);
  if (!post.author) return <span className="text-xs text-fg-muted">{date}</span>;
  return (
    <div className="flex items-center gap-2">
      <Link href={`/author/${post.author._id}`} className="relative z-10 shrink-0 rounded-full">
        <Avatar src={post.author.avatar} firstName={post.author.firstName} lastName={post.author.lastName} size="xs" />
      </Link>
      <p className="truncate text-xs text-fg-muted">
        <Link href={`/author/${post.author._id}`} className="relative z-10 font-medium text-fg hover:underline">
          {fullName(post.author.firstName, post.author.lastName)}
        </Link>
        {date && <span> · {date}</span>}
      </p>
    </div>
  );
}

export function PostCard({ post, variant = "grid", showStatus, actions, href, priority, className }: PostCardProps) {
  const link = href ?? `/home/${post._id}`;
  const alt = post.coverAlt || "";
  const img = post.thumbnail;

  if (variant === "featured") {
    return (
      <article className={cn("group relative overflow-hidden rounded-2xl border border-edge bg-surface shadow-sm", className)}>
        <div className="grid md:grid-cols-2">
          <Link href={link} className="relative aspect-[16/10] overflow-hidden bg-raised md:aspect-auto md:min-h-[360px]" aria-hidden tabIndex={-1}>
            {img && (
              <Image
                src={img}
                alt={alt}
                fill
                priority={priority}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            )}
          </Link>
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone="accent">Featured</Badge>
              {post.category && <Badge tone="outline">{post.category}</Badge>}
              {showStatus && <StatusBadges post={post} />}
            </div>
            <h2 className="text-2xl font-semibold leading-tight sm:text-3xl lg:text-4xl">
              <Link href={link} className="after:absolute after:inset-0 focus-visible:outline-none">
                {post.title}
              </Link>
            </h2>
            {post.description && <p className="mt-3 line-clamp-3 text-base text-fg-muted">{truncate(post.description, 220)}</p>}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <AuthorLine post={post} />
              <Meta post={post} />
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (variant === "list") {
    return (
      <article className={cn("group relative flex gap-4 py-5 sm:gap-6", className)}>
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <AuthorLine post={post} />
            {showStatus && <StatusBadges post={post} />}
          </div>
          <h3 className="text-lg font-semibold leading-snug sm:text-xl">
            <Link href={link} className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline decoration-1 underline-offset-4">
              {post.title}
            </Link>
          </h3>
          {post.description && <p className="mt-1.5 line-clamp-2 text-sm text-fg-muted">{post.description}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {post.category && <Badge tone="outline">{post.category}</Badge>}
            <Meta post={post} />
            {actions && <div className="relative z-10 ml-auto flex items-center gap-1">{actions}</div>}
          </div>
        </div>
        {img && (
          <Link href={link} tabIndex={-1} aria-hidden className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-raised sm:h-28 sm:w-44">
            <Image src={img} alt={alt} fill sizes="176px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
          </Link>
        )}
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className={cn("group relative flex items-start gap-3", className)}>
        {img && (
          <Link href={link} tabIndex={-1} aria-hidden className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-raised">
            <Image src={img} alt={alt} fill sizes="80px" className="object-cover" />
          </Link>
        )}
        <div className="min-w-0">
          <h4 className="line-clamp-2 font-sans text-sm font-semibold leading-snug tracking-normal">
            <Link href={link} className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline underline-offset-4">
              {post.title}
            </Link>
          </h4>
          <p className="mt-1 text-xs text-fg-muted">
            {post.author ? fullName(post.author.firstName, post.author.lastName) + " · " : ""}
            {post.readingTime ?? 1} min read
          </p>
        </div>
      </article>
    );
  }

  // grid (default)
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-edge bg-surface shadow-xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-edge-strong hover:shadow-md",
        className
      )}
    >
      <Link href={link} tabIndex={-1} aria-hidden className="relative aspect-[16/10] overflow-hidden bg-raised">
        {img ? (
          <Image
            src={img}
            alt={alt}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-fg-subtle">No cover</div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          {post.category && <Badge tone="outline">{post.category}</Badge>}
          {showStatus && <StatusBadges post={post} />}
          <span className="ml-auto text-xs text-fg-muted">{post.readingTime ?? 1} min</span>
        </div>
        <h3 className="text-lg font-semibold leading-snug">
          <Link href={link} className="after:absolute after:inset-0 focus-visible:outline-none">
            {post.title}
          </Link>
        </h3>
        {post.description && <p className="mt-2 line-clamp-2 text-sm text-fg-muted">{post.description}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <AuthorLine post={post} />
          {actions ? <div className="relative z-10 flex items-center gap-1">{actions}</div> : <Meta post={post} className="shrink-0 [&>span:first-child]:hidden" />}
        </div>
      </div>
    </article>
  );
}

export default PostCard;
