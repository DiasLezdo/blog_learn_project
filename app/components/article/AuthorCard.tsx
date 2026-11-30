import Link from "next/link";
import { cn, formatCompact, fullName } from "@/libs/utils";
import { Avatar } from "../ui/Avatar";
import { FollowButton } from "../post/FollowButton";
import { SocialLinks, type SocialLinkSet } from "./SocialLinks";

export interface AuthorInfo {
  _id: string;
  firstName: string;
  lastName?: string;
  avatar?: string;
  bio?: string;
  profession?: string;
  socialLinks?: SocialLinkSet | null;
  followersCount: number;
  postsCount?: number;
}

export function AuthorCard({
  author,
  isFollowing,
  isLoggedIn,
  isSelf,
  className,
}: {
  author: AuthorInfo;
  isFollowing: boolean;
  isLoggedIn: boolean;
  isSelf: boolean;
  className?: string;
}) {
  const name = fullName(author.firstName, author.lastName);
  const href = `/author/${author._id}`;
  return (
    <section aria-label="About the author" className={cn("rounded-2xl border border-edge bg-surface p-6 sm:p-7", className)}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <Link href={href} className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Avatar src={author.avatar} firstName={author.firstName} lastName={author.lastName} size="xl" ring />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="font-sans text-xs font-semibold uppercase tracking-wider text-fg-subtle">Written by</p>
          <h2 className="mt-1 font-sans text-xl font-semibold tracking-normal">
            <Link href={href} className="hover:underline underline-offset-4">
              {name}
            </Link>
          </h2>
          <p className="text-sm text-fg-muted">
            {author.profession}
            {author.profession && " · "}
            {formatCompact(author.followersCount)} {author.followersCount === 1 ? "follower" : "followers"}
            {typeof author.postsCount === "number" && (
              <>
                {" · "}
                {author.postsCount} {author.postsCount === 1 ? "story" : "stories"}
              </>
            )}
          </p>
          {author.bio && author.bio !== "No Bio" && <p className="mt-3 text-sm leading-relaxed text-fg">{author.bio}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <FollowButton userId={author._id} initialFollowing={isFollowing} isLoggedIn={isLoggedIn} isSelf={isSelf} size="sm" />
            <SocialLinks links={author.socialLinks} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default AuthorCard;
