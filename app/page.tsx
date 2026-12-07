import dbConnect from "@/libs/dbConn";
import { getSessionUser } from "@/libs/auth";
import { publishDuePosts } from "@/libs/posts";
import Post from "@/models/post";
import "@/models/user";
import type { LeanPost } from "@/libs/types";
import { Hero } from "./components/landing/Hero";
import { LatestStories } from "./components/landing/LatestStories";
import { Features } from "./components/landing/Features";
import { Topics } from "./components/landing/Topics";
import { CtaBand } from "./components/landing/CtaBand";
import { toPostCardData } from "./components/post/PostCard";

const PUBLIC = { status: "published", visible: "public" } as const;

export default async function LandingPage() {
  let isLoggedIn = false;
  let latest: ReturnType<typeof toPostCardData>[] = [];
  let storyCount = 0;
  const counts: Record<string, number> = {};

  try {
    await dbConnect();
    await publishDuePosts();
    const [session, posts, total, byCategory] = await Promise.all([
      getSessionUser(),
      Post.find(PUBLIC)
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(6)
        .select("title description thumbnail coverAlt tags category readingTime views likes comments publishedAt createdAt createdUser")
        .populate({ path: "createdUser", select: "firstName lastName avatar" })
        .lean<LeanPost[]>(),
      Post.countDocuments(PUBLIC),
      Post.aggregate([{ $match: PUBLIC }, { $group: { _id: "$category", count: { $sum: 1 } } }]),
    ]);
    isLoggedIn = !!session;
    latest = posts.map(toPostCardData);
    storyCount = total;
    for (const row of byCategory) if (row._id) counts[String(row._id)] = row.count;
  } catch (err) {
    if ((err as { digest?: string })?.digest === "DYNAMIC_SERVER_USAGE") throw err;
    console.error("Landing page data failed", err);
  }

  return (
    <>
      <Hero isLoggedIn={isLoggedIn} storyCount={storyCount} />
      <LatestStories posts={latest} />
      <Features />
      <Topics counts={counts} />
      <CtaBand isLoggedIn={isLoggedIn} />
    </>
  );
}
