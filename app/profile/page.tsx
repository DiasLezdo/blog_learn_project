import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FilePen, PenLine, Settings } from "lucide-react";
import dbConnect from "@/libs/dbConn";
import { getCurrentUser } from "@/libs/auth";
import Post from "@/models/post";
import type { LeanPost } from "@/libs/types";
import { ProfileHeader } from "../components/profile/ProfileHeader";
import { AvatarUploader } from "../components/profile/AvatarUploader";
import { Button } from "../components/ui/Button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/Tabs";
import { EmptyState } from "../components/ui/EmptyState";
import { Badge } from "../components/ui/Badge";
import { PostCard, toPostCardData } from "../components/post/PostCard";

export const metadata: Metadata = {
  title: "Your profile",
  description: "Your Belogoo profile",
  icons: { icon: [{ url: "/favicon/profile.ico" }] },
};

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return redirect("/signin?next=/profile");

  await dbConnect();
  const posts = await Post.find({ createdUser: user._id })
    .sort({ createdAt: -1 })
    .select("title description thumbnail coverAlt tags category readingTime views likes comments status visible publishedAt createdAt")
    .lean<LeanPost[]>();

  const published = posts.filter((p) => p.status === "published");
  const drafts = posts.filter((p) => p.status !== "published");
  const totalViews = posts.reduce((n, p) => n + (p.views ?? 0), 0);
  const totalLikes = posts.reduce((n, p) => n + (Array.isArray(p.likes) ? p.likes.length : 0), 0);

  const author = { _id: user._id, firstName: user.firstName, lastName: user.lastName, avatar: user.avatar };
  const serialize = (p: LeanPost) => ({ ...toPostCardData(p), author });

  return (
    <div className="container-page py-8 animate-in">
      <ProfileHeader
        firstName={user.firstName}
        lastName={user.lastName}
        username={user.username}
        profession={user.profession}
        bio={user.bio}
        avatar={user.avatar}
        socialLinks={user.socialLinks}
        stats={[
          { label: "stories", value: published.length },
          { label: "followers", value: user.followersCount },
          { label: "following", value: user.followingCount },
          { label: "views", value: totalViews },
          { label: "likes", value: totalLikes },
        ]}
        avatarSlot={<AvatarUploader src={user.avatar} firstName={user.firstName} lastName={user.lastName} />}
        actions={
          <>
            <Button href="/post" size="sm" leftIcon={<PenLine className="h-4 w-4" />}>
              Write
            </Button>
            <Button href="/settings" size="sm" variant="outline" leftIcon={<Settings className="h-4 w-4" />}>
              Edit profile
            </Button>
          </>
        }
      />

      <Tabs defaultValue="published" className="mt-8">
        <TabsList aria-label="Your stories">
          <TabsTrigger value="published">
            Published <Badge tone="neutral">{published.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="drafts">
            Drafts &amp; scheduled <Badge tone="neutral">{drafts.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="published">
          {published.length === 0 ? (
            <EmptyState
              icon={<PenLine />}
              title="Nothing published yet"
              description="Your published stories will appear here for readers to discover."
              action={<Button href="/post">Write your first story</Button>}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {published.map((p) => (
                <PostCard
                  key={String(p._id)}
                  post={serialize(p)}
                  showStatus
                  actions={
                    <Button href={`/home/${p._id}/edit`} size="xs" variant="ghost" aria-label={`Edit ${p.title}`}>
                      Edit
                    </Button>
                  }
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="drafts">
          {drafts.length === 0 ? (
            <EmptyState
              icon={<FilePen />}
              title="No drafts"
              description="Drafts and scheduled stories live here until they go live."
              action={<Button href="/post" variant="outline">Start a draft</Button>}
              compact
            />
          ) : (
            <div className="divide-y divide-edge surface-card px-5">
              {drafts.map((p) => (
                <PostCard
                  key={String(p._id)}
                  post={serialize(p)}
                  variant="list"
                  showStatus
                  href={`/home/${p._id}/edit`}
                  actions={
                    <Button href={`/home/${p._id}/edit`} size="xs" variant="secondary">
                      Continue editing
                    </Button>
                  }
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
