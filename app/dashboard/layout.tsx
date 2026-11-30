import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LayoutDashboard, FileText, MessageCircle, PenLine } from "lucide-react";
import { getCurrentUser } from "@/libs/auth";
import { SectionNav } from "../components/dashboard/DashboardNav";
import { Button } from "../components/ui/Button";
import { Avatar } from "../components/ui/Avatar";
import { fullName } from "@/libs/utils";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

const items = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/posts", label: "Posts", icon: FileText },
  { href: "/dashboard/comments", label: "Comments", icon: MessageCircle },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/dashboard");

  return (
    <div className="container-page py-8">
      <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-10">
        <aside className="mb-6 lg:mb-0">
          <div className="lg:sticky lg:top-24">
            <div className="mb-4 hidden items-center gap-3 lg:flex">
              <Avatar src={user.avatar} firstName={user.firstName} lastName={user.lastName} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{fullName(user.firstName, user.lastName)}</p>
                <p className="truncate text-xs text-fg-muted">{user.profession}</p>
              </div>
            </div>
            <Button href="/post" className="mb-4 hidden w-full lg:flex" leftIcon={<PenLine className="h-4 w-4" />}>
              New story
            </Button>
            <div className="flex items-center gap-2 lg:block">
              <SectionNav items={items} label="Dashboard" className="flex-1" />
              <Button href="/post" size="sm" className="shrink-0 lg:hidden" leftIcon={<PenLine className="h-4 w-4" />}>
                New
              </Button>
            </div>
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
