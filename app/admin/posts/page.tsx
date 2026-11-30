import { PostsTable } from "@/app/components/dashboard/PostsTable";
import { loadPosts, toPostRow } from "@/app/components/dashboard/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Posts · Admin" };

export default async function AdminPostsPage() {
  const posts = (await loadPosts(null)).map(toPostRow);
  return (
    <div className="space-y-6 animate-in">
      <header>
        <h1 className="text-3xl font-semibold">All posts</h1>
        <p className="mt-1 text-sm text-fg-muted">Every story on the site. Bulk actions and deletes apply as an administrator.</p>
      </header>
      <PostsTable posts={posts} mode="admin" />
    </div>
  );
}
