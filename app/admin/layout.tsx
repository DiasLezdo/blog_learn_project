import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FileText, LayoutDashboard, MessageSquareText, ShieldCheck, Users } from "lucide-react";
import { getCurrentUser } from "@/libs/auth";
import { SectionNav } from "../components/dashboard/DashboardNav";
import { Badge } from "../components/ui/Badge";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
};

const items = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/posts", label: "Posts", icon: FileText },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/feedbacks", label: "Feedback", icon: MessageSquareText },
];

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/admin");
  if (user.role !== 1) redirect("/error/other");

  return (
    <div className="container-page py-8">
      <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-10">
        <aside className="mb-6 lg:mb-0">
          <div className="lg:sticky lg:top-24">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-accent" aria-hidden />
              <span className="font-sans text-sm font-semibold">Admin console</span>
              <Badge tone="accent" className="ml-auto lg:ml-0">
                Staff
              </Badge>
            </div>
            <SectionNav items={items} label="Admin" />
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
