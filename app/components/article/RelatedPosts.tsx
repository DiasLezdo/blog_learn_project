import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PostCard, type PostCardData } from "../post/PostCard";

export function RelatedPosts({
  title,
  posts,
  moreHref,
  moreLabel,
  variant = "grid",
}: {
  title: string;
  posts: PostCardData[];
  moreHref?: string;
  moreLabel?: string;
  variant?: "grid" | "compact";
}) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby={`${title.replace(/\s+/g, "-").toLowerCase()}-heading`} className="mt-14">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 id={`${title.replace(/\s+/g, "-").toLowerCase()}-heading`} className="font-sans text-lg font-semibold tracking-normal">
          {title}
        </h2>
        {moreHref && (
          <Link href={moreHref} className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline underline-offset-4">
            {moreLabel ?? "See all"} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </div>
      {variant === "grid" ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <PostCard key={p._id} post={p} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {posts.map((p) => (
            <PostCard key={p._id} post={p} variant="compact" />
          ))}
        </div>
      )}
    </section>
  );
}

export default RelatedPosts;
