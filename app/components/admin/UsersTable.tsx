"use client";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Trash2, Users, X } from "lucide-react";
import { cn, formatCompact, formatDate, fullName } from "@/libs/utils";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { ConfirmDialog } from "../ui/Dialog";
import { EmptyState } from "../ui/EmptyState";
import { Input, Select } from "../ui/Input";
import { useToast } from "../ui/Toast";

export interface UserRow {
  _id: string;
  firstName: string;
  lastName?: string;
  email: string;
  avatar?: string;
  role: number;
  verify: boolean;
  profession?: string;
  createdAt: string;
  postsCount: number;
  followersCount: number;
}

type RoleFilter = "all" | "admin" | "member" | "unverified";

export function UsersTable({ users, currentUserId }: { users: UserRow[]; currentUserId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [role, setRole] = useState<RoleFilter>("all");
  const [target, setTarget] = useState<UserRow | null>(null);
  const [pending, start] = useTransition();

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return users.filter((u) => {
      if (role === "admin" && u.role !== 1) return false;
      if (role === "member" && u.role === 1) return false;
      if (role === "unverified" && u.verify) return false;
      if (term && !fullName(u.firstName, u.lastName).toLowerCase().includes(term) && !u.email.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [users, q, role]);

  const remove = (u: UserRow) => {
    start(async () => {
      try {
        const res = await fetch("/api/admin/user", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: u._id }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Delete failed");
        toast.success("User deleted", `${fullName(u.firstName, u.lastName)} and their stories were removed.`);
        setTarget(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Delete failed");
      }
    });
  };

  const DeleteBtn = ({ u }: { u: UserRow }) => (
    <Button
      size="icon-sm"
      variant="ghost"
      aria-label={u._id === currentUserId ? "You cannot delete your own account" : `Delete ${fullName(u.firstName, u.lastName)}`}
      disabled={u._id === currentUserId}
      onClick={() => setTarget(u)}
      className="text-fg-muted hover:text-danger"
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="users-search" className="sr-only">
            Search users
          </label>
          <Input
            id="users-search"
            type="search"
            placeholder="Search by name or email"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            leftIcon={<Search />}
            rightIcon={
              q ? (
                <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="pointer-events-auto rounded p-0.5 hover:text-fg">
                  <X />
                </button>
              ) : undefined
            }
          />
        </div>
        <div>
          <label htmlFor="users-role" className="sr-only">
            Filter
          </label>
          <Select id="users-role" value={role} onChange={(e) => setRole(e.target.value as RoleFilter)} className="sm:w-44">
            <option value="all">Everyone</option>
            <option value="admin">Admins</option>
            <option value="member">Members</option>
            <option value="unverified">Unverified</option>
          </Select>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState compact icon={<Users />} title="No users match" description="Try a different search or filter." />
      ) : (
        <>
          <div className="surface-card hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-raised/60 text-xs uppercase tracking-wide text-fg-subtle">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-left font-medium">
                    User
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-left font-medium">
                    Role
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-left font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">
                    Stories
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">
                    Followers
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-left font-medium">
                    Joined
                  </th>
                  <th scope="col" className="w-12 px-4 py-2.5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-edge">
                {rows.map((u) => (
                  <tr key={u._id} className="transition-colors hover:bg-raised/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={u.avatar} firstName={u.firstName} lastName={u.lastName} size="sm" />
                        <div className="min-w-0">
                          <Link href={`/author/${u._id}`} className="block truncate font-medium text-fg hover:underline underline-offset-4">
                            {fullName(u.firstName, u.lastName)}
                            {u._id === currentUserId && <span className="ml-1.5 text-xs text-fg-subtle">(you)</span>}
                          </Link>
                          <p className="truncate text-xs text-fg-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{u.role === 1 ? <Badge tone="accent">Admin</Badge> : <Badge tone="neutral">Member</Badge>}</td>
                    <td className="px-4 py-3">{u.verify ? <Badge tone="success" dot>Verified</Badge> : <Badge tone="warning" dot>Unverified</Badge>}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatCompact(u.postsCount)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatCompact(u.followersCount)}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-fg-muted">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <DeleteBtn u={u} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {rows.map((u) => (
              <li key={u._id} className="surface-card p-4">
                <div className="flex items-start gap-3">
                  <Avatar src={u.avatar} firstName={u.firstName} lastName={u.lastName} size="md" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/author/${u._id}`} className="block truncate text-sm font-medium hover:underline underline-offset-4">
                      {fullName(u.firstName, u.lastName)}
                    </Link>
                    <p className="truncate text-xs text-fg-muted">{u.email}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {u.role === 1 ? <Badge tone="accent">Admin</Badge> : <Badge tone="neutral">Member</Badge>}
                      {u.verify ? <Badge tone="success">Verified</Badge> : <Badge tone="warning">Unverified</Badge>}
                    </div>
                  </div>
                  <DeleteBtn u={u} />
                </div>
                <p className={cn("mt-3 text-xs text-fg-muted")}>
                  {formatCompact(u.postsCount)} stories · {formatCompact(u.followersCount)} followers · joined {formatDate(u.createdAt)}
                </p>
              </li>
            ))}
          </ul>
          <p className="text-xs text-fg-subtle">
            Showing {rows.length} of {users.length} users
          </p>
        </>
      )}

      <ConfirmDialog
        open={!!target}
        onOpenChange={(o) => !o && setTarget(null)}
        title={target ? `Delete ${fullName(target.firstName, target.lastName)}?` : "Delete user?"}
        description="This permanently removes the account and every story they published. This cannot be undone."
        confirmLabel="Delete user"
        destructive
        loading={pending}
        onConfirm={() => {
          if (target) remove(target);
        }}
      />
    </div>
  );
}

export default UsersTable;
