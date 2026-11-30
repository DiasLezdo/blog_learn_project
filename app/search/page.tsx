import { Suspense } from "react";
import type { Metadata } from "next";
import dbConnect from "@/libs/dbConn";
import { publishDuePosts } from "@/libs/posts";
import { POST_CATEGORIES } from "@/libs/utils";
import Post from "@/models/post";
import { SearchBox } from "../components/layout/SearchBox";
import { SearchResults } from "../components/home/SearchResults";
import { Skeleton } from "../components/ui/Skeleton";
import type { SearchState } from "../components/home/SearchFilters";

export const metadata: Metadata = {
  title: "Explore",
  description: "Search stories by title, topic, tag or writer.",
};

function parseState(sp: Record<string, string | undefined>): SearchState {
  const sort = sp.sort === "trending" || sp.sort === "oldest" ? sp.sort : "latest";
  return {
    q: (sp.q ?? "").trim().slice(0, 100),
    tag: (sp.tag ?? "").trim().toLowerCase().slice(0, 30),
    category: sp.category && (POST_CATEGORIES as readonly string[]).includes(sp.category) ? sp.category : "",
    sort,
  };
}

async function loadPopularTags(): Promise<string[]> {
  try {
    const rows = await Post.aggregate([
      { $match: { status: "published", visible: "public", tags: { $exists: true, $ne: [] } } },
      { $unwind: "$tags" },
      { $group: { _id: "$tags", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);
    return rows.map((r) => String(r._id));
  } catch {
    return [];
  }
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const state = parseState(await searchParams);
  await dbConnect();
  await publishDuePosts();
  const popularTags = await loadPopularTags();

  return (
    <div className="container-page py-8 sm:py-10">
      <header className="mb-8 max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-wider text-accent">Explore</p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{state.q ? `Results for “${state.q}”` : "Find your next read"}</h1>
        <div className="mt-5">
          <Suspense fallback={<Skeleton className="h-9 w-full rounded-full" />}>
            <SearchBox key={state.q} autoFocus={!state.q} defaultValue={state.q} className="max-w-xl [&_input]:h-11 [&_input]:text-base" />
          </Suspense>
        </div>
      </header>

      <Suspense fallback={<Skeleton className="h-10 w-full" />}>
        <SearchResults state={state} popularTags={popularTags} />
      </Suspense>
    </div>
  );
}
