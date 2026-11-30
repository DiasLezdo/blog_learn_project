import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Bell, Palette, User, UserCog } from "lucide-react";
import { getCurrentUser } from "@/libs/auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/Tabs";
import { ProfileForm } from "../components/profile/ProfileForm";
import { AvatarUploader } from "../components/profile/AvatarUploader";
import { AccountForm } from "../components/settings/AccountForm";
import { NotificationsForm } from "../components/settings/NotificationsForm";
import { ThemeSegmented } from "../components/theme/ThemeToggle";

export const metadata: Metadata = { title: "Settings" };

const TABS = ["profile", "account", "notifications", "appearance"] as const;
type Tab = (typeof TABS)[number];

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="surface-card p-5 sm:p-7">
      <div className="mb-6 border-b border-edge pb-4">
        <h2 className="font-sans text-lg font-semibold tracking-normal">{title}</h2>
        <p className="mt-1 text-sm text-fg-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getCurrentUser();
  if (!user) return redirect("/signin?next=/settings");

  const requested = (await searchParams).tab as Tab | undefined;
  const initialTab: Tab = requested && TABS.includes(requested) ? requested : "profile";

  return (
    <div className="container-page py-8 animate-in">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-fg-muted">Manage how you appear on Belogoo and how we reach you.</p>
      </header>

      <Tabs defaultValue={initialTab} orientation="vertical" className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <TabsList variant="pill" aria-label="Settings sections" className="lg:flex-col lg:items-stretch lg:self-start lg:bg-transparent lg:p-0">
          <TabsTrigger value="profile" className="lg:justify-start">
            <User className="h-4 w-4" /> Profile
          </TabsTrigger>
          <TabsTrigger value="account" className="lg:justify-start">
            <UserCog className="h-4 w-4" /> Account
          </TabsTrigger>
          <TabsTrigger value="notifications" className="lg:justify-start">
            <Bell className="h-4 w-4" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="appearance" className="lg:justify-start">
            <Palette className="h-4 w-4" /> Appearance
          </TabsTrigger>
        </TabsList>

        <div className="min-w-0">
          <TabsContent value="profile" className="mt-0">
            <Section title="Public profile" description="This information appears on your author page and next to your stories.">
              <div className="mb-8 flex items-center gap-5">
                <AvatarUploader src={user.avatar} firstName={user.firstName} lastName={user.lastName} size="xl" compact />
                <div className="text-sm text-fg-muted">
                  <p className="font-medium text-fg">Profile photo</p>
                  <p>PNG, JPEG, WebP or GIF up to 5 MB. Square images look best.</p>
                </div>
              </div>
              <ProfileForm
                initial={{
                  firstName: user.firstName,
                  lastName: user.lastName,
                  profession: user.profession,
                  bio: user.bio === "No Bio" ? "" : user.bio,
                  socialLinks: {
                    facebook: user.socialLinks.facebook ?? "",
                    twitter: user.socialLinks.twitter ?? "",
                    linkedin: user.socialLinks.linkedin ?? "",
                    website: user.socialLinks.website ?? "",
                    github: user.socialLinks.github ?? "",
                  },
                }}
              />
            </Section>
          </TabsContent>

          <TabsContent value="account" className="mt-0">
            <Section title="Account" description="Your handle and sign-in details.">
              <AccountForm initialUsername={user.username} email={user.email} />
            </Section>
          </TabsContent>

          <TabsContent value="notifications" className="mt-0">
            <Section title="Notifications" description="Choose what shows up in your notifications. Changes save instantly.">
              <NotificationsForm initial={user.notificationPrefs} />
            </Section>
          </TabsContent>

          <TabsContent value="appearance" className="mt-0">
            <Section title="Appearance" description="Pick a theme for this device. Reading font size is adjustable on every story.">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-fg">Theme</p>
                  <p className="mt-0.5 text-xs text-fg-muted">System follows your operating system setting.</p>
                </div>
                <ThemeSegmented />
              </div>
            </Section>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
