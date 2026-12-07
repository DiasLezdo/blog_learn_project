import { redirect } from "next/navigation";
import dbConnect from "@/libs/dbConn";
import { getCurrentUser } from "@/libs/auth";
import User from "@/models/user";
import Post from "@/models/post";
import { UsersTable, type UserRow } from "@/app/components/admin/UsersTable";
import type { LeanUser } from "@/libs/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Users · Admin" };

export default async function AdminUsersPage() {
  const me = await getCurrentUser();
  if (!me || me.role !== 1) redirect("/error/other");

  await dbConnect();
  const [users, counts] = await Promise.all([
    User.find().sort({ createdAt: -1 }).select("firstName lastName email avatar role verify profession createdAt followers").lean<LeanUser[]>(),
    Post.aggregate<{ _id: unknown; n: number }>([{ $group: { _id: "$createdUser", n: { $sum: 1 } } }]),
  ]);
  const postCount = new Map<string, number>(counts.map((c) => [String(c._id), c.n]));

  const rows: UserRow[] = users.map((u) => ({
    _id: String(u._id),
    firstName: u.firstName ?? "",
    lastName: u.lastName ?? "",
    email: u.email ?? "",
    avatar: u.avatar ?? "",
    role: u.role ?? 0,
    verify: !!u.verify,
    profession: u.profession ?? "",
    createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
    postsCount: postCount.get(String(u._id)) ?? 0,
    followersCount: Array.isArray(u.followers) ? u.followers.length : 0,
  }));

  return (
    <div className="space-y-6 animate-in">
      <header>
        <h1 className="text-3xl font-semibold">Users</h1>
        <p className="mt-1 text-sm text-fg-muted">{rows.length} accounts. Deleting a user also removes their stories.</p>
      </header>
      <UsersTable users={rows} currentUserId={me._id} />
    </div>
  );
}
