import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hash } from "lucide-react";
import dbConnect from "@/libs/dbConn";
import { publishDuePosts } from "@/libs/posts";
import Post from "@/models/post";
import { Feed } from "@/app/components/home/Feed";
import { Tag } from "@/app/components/ui/Badge";
import { EmptyState } from "@/app/components/ui/EmptyState";
import { Button } from "@/app/components/ui/Button";

function cleanTag(raw: string): string {
  try {
    return decodeURIComponent(raw).trim().toLowerCase().replace(/^#/, "").slice(0, 30);
  } catch {
    return "";
  }
}

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }): Promise<Metadata> {
  const tag = cleanTag((await params).tag);
  return {
    title: tag ? `#${tag}` : "Tag",
    description: tag ? `Stories tagged #${tag} on Belogoo.` : undefined,
  };
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const tag = cleanTag((await params).tag);
  if (!tag) notFound();

  await dbConnect();
  await publishDuePosts();

  const [count, related] = await Promise.all([
    Post.countDocuments({ status: "published", visible: "public", tags: tag }),
    Post.aggregate([
      { $match: { status: "published", visible: "public", tags: tag } },
      { $unwind: "$tags" },
      { $match: { tags: { $ne: tag } } },
      { $group: { _id: "$tags", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
  ]);

  return (
    <div className="container-page py-8 sm:py-10">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium uppercase tracking-wider text-accent">
            <Hash className="h-4 w-4" /> Tag
          </p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">#{tag}</h1>
          <p className="mt-2 text-sm text-fg-muted">
            {count.toLocaleString()} {count === 1 ? "story" : "stories"}
          </p>
        </div>
        {related.length > 0 && (
          <div className="flex flex-wrap items-center gap-2" aria-label="Related tags">
            <span className="text-xs text-fg-subtle">Related:</span>
            {related.map((r) => (
              <Tag key={String(r._id)} tag={String(r._id)} />
            ))}
          </div>
        )}
      </header>

      <Feed
        params={{ tag }}
        emptyState={
          <EmptyState
            icon={<Hash />}
            title={`No stories tagged #${tag} yet`}
            description="Be the first to write one, or explore what others are reading."
            action={
              <>
                <Button href="/post">Write a story</Button>
                <Button href="/search" variant="ghost">
                  Explore
                </Button>
              </>
            }
          />
        }
      />
    </div>
  );
}
