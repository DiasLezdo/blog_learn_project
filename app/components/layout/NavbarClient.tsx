"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  FilePen,
  LayoutDashboard,
  LogOut,
  Menu,
  PenLine,
  Search,
  Settings,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { cn, fullName } from "@/libs/utils";
import { Wordmark } from "./Wordmark";
import { SearchBox } from "./SearchBox";
import { NotificationsMenu } from "./NotificationsMenu";
import { ThemeToggle, ThemeSegmented } from "../theme/ThemeToggle";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/DropdownMenu";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "../ui/Sheet";
import { useToast } from "../ui/Toast";

export interface NavUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string;
  role: number;
}

const primaryLinks = [
  { href: "/home", label: "Home" },
  { href: "/search", label: "Explore" },
  { href: "/about", label: "About" },
];

export function NavbarClient({ user, unread }: { user: NavUser | null; unread: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/user/logout");
      toast.success("Signed out", "See you soon.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out", "Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const isActive = (href: string) => (href === "/home" ? pathname === "/home" || pathname.startsWith("/home/") : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-edge/80 bg-canvas/80 backdrop-blur-xl supports-[backdrop-filter]:bg-canvas/70">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:text-accent-fg"
      >
        Skip to content
      </a>
      <div className="container-page flex h-16 items-center gap-3">
        {/* Mobile menu */}
        <Sheet>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-fg-muted hover:bg-raised hover:text-fg md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left">
            <div className="px-5 pt-5">
              <Wordmark />
            </div>
            <nav className="mt-6 flex flex-col gap-1 px-3" aria-label="Mobile">
              {primaryLinks.map((l) => (
                <SheetClose asChild key={l.href}>
                  <Link
                    href={l.href}
                    className={cn(
                      "rounded-md px-3 py-2.5 text-base font-medium transition-colors",
                      isActive(l.href) ? "bg-raised text-fg" : "text-fg-muted hover:bg-raised hover:text-fg"
                    )}
                  >
                    {l.label}
                  </Link>
                </SheetClose>
              ))}
              {user && (
                <>
                  <div className="my-2 h-px bg-edge" />
                  {[
                    { href: "/post", label: "Write a story", icon: PenLine },
                    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
                    { href: "/mypost", label: "My posts", icon: FilePen },
                    { href: "/library", label: "Library", icon: Bookmark },
                    { href: "/profile", label: "Profile", icon: UserIcon },
                    { href: "/settings", label: "Settings", icon: Settings },
                    ...(user.role === 1 ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }] : []),
                  ].map((l) => (
                    <SheetClose asChild key={l.href}>
                      <Link href={l.href} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-base font-medium text-fg-muted transition-colors hover:bg-raised hover:text-fg">
                        <l.icon className="h-4.5 w-4.5" />
                        {l.label}
                      </Link>
                    </SheetClose>
                  ))}
                </>
              )}
            </nav>
            <div className="mt-auto space-y-3 border-t border-edge p-5">
              <ThemeSegmented className="w-full justify-between" />
              {user ? (
                <Button variant="outline" className="w-full" onClick={logout} loading={loggingOut} leftIcon={<LogOut className="h-4 w-4" />}>
                  Sign out
                </Button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <SheetClose asChild>
                    <Button variant="outline" href="/signin">
                      Sign in
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button href="/signup">Get started</Button>
                  </SheetClose>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <Wordmark className="shrink-0" />

        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Primary">
          {primaryLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                isActive(l.href) ? "bg-raised text-fg" : "text-fg-muted hover:bg-raised/70 hover:text-fg"
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <SearchBox className="hidden w-56 lg:block xl:w-72" />
          <Link
            href="/search"
            aria-label="Search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-fg-muted hover:bg-raised hover:text-fg lg:hidden"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>

          <Button href="/post" size="sm" className="hidden sm:inline-flex" leftIcon={<PenLine className="h-4 w-4" />}>
            Write
          </Button>

          <ThemeToggle className="hidden md:inline-flex" />

          {user ? (
            <>
              <NotificationsMenu initialUnread={unread} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Account menu"
                    className="ml-0.5 rounded-full ring-offset-canvas transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 data-[state=open]:ring-2 data-[state=open]:ring-accent/40"
                  >
                    <Avatar src={user.avatar} firstName={user.firstName} lastName={user.lastName} size="sm" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-60">
                  <div className="flex items-center gap-3 px-2.5 py-2">
                    <Avatar src={user.avatar} firstName={user.firstName} lastName={user.lastName} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{fullName(user.firstName, user.lastName)}</p>
                      <p className="truncate text-xs text-fg-muted">{user.email}</p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => router.push("/post")} className="sm:hidden">
                    <PenLine /> Write a story
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push("/dashboard")}>
                    <LayoutDashboard /> Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push("/mypost")}>
                    <FilePen /> My posts
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push("/library")}>
                    <Bookmark /> Library
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => router.push("/profile")}>
                    <UserIcon /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push("/settings")}>
                    <Settings /> Settings
                  </DropdownMenuItem>
                  {user.role === 1 && (
                    <DropdownMenuItem onSelect={() => router.push("/admin")}>
                      <ShieldCheck /> Admin
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="md:hidden">Theme</DropdownMenuLabel>
                  <div className="px-2 pb-2 md:hidden">
                    <ThemeSegmented className="w-full justify-between" />
                  </div>
                  <DropdownMenuItem onSelect={logout} destructive>
                    <LogOut /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" href="/signin" className="hidden sm:inline-flex">
                Sign in
              </Button>
              <Button size="sm" href="/signup" variant="secondary">
                Get started
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default NavbarClient;
