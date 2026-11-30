import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PostCard, type PostCardData } from "../post/PostCard";

export function LatestStories({ posts }: { posts: PostCardData[] }) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby="latest-heading" className="container-page py-16 sm:py-20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-accent">Fresh off the press</p>
          <h2 id="latest-heading" className="mt-2 text-3xl font-semibold sm:text-4xl">
            Latest stories
          </h2>
        </div>
        <Link href="/home" className="link-muted inline-flex items-center gap-1 text-sm font-medium">
          See all stories <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p, i) => (
          <PostCard key={p._id} post={p} priority={i === 0} />
        ))}
      </div>
    </section>
  );
}

export default LatestStories;
