import * as React from "react";
import { Avatar } from "../ui/Avatar";
import { SocialLinks, type SocialLinkSet } from "./SocialLinks";
import { cn, formatCompact, fullName } from "@/libs/utils";

export interface ProfileStat {
  label: string;
  value: number;
}

/**
 * Cover band + identity block shared by /profile and /author/[id].
 * Pass `avatarSlot` to replace the plain avatar (e.g. with AvatarUploader).
 */
export function ProfileHeader({
  firstName,
  lastName,
  username,
  profession,
  bio,
  avatar,
  socialLinks,
  stats,
  actions,
  avatarSlot,
  className,
}: {
  firstName: string;
  lastName?: string;
  username?: string;
  profession?: string;
  bio?: string;
  avatar?: string;
  socialLinks?: SocialLinkSet | null;
  stats?: ProfileStat[];
  actions?: React.ReactNode;
  avatarSlot?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("surface-card overflow-hidden", className)}>
      <div
        aria-hidden
        className="h-32 w-full bg-gradient-to-br from-accent/80 via-accent-soft to-raised sm:h-40"
        style={{ backgroundImage: "radial-gradient(ellipse at 20% 0%, rgb(var(--c-accent) / 0.55), transparent 55%), radial-gradient(ellipse at 90% 100%, rgb(var(--c-accent-soft)), transparent 60%)" }}
      />
      <div className="px-5 pb-6 sm:px-8">
        <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            {avatarSlot ?? <Avatar src={avatar} firstName={firstName} lastName={lastName} size="2xl" ring className="bg-surface" />}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2 sm:pb-1">{actions}</div>}
        </div>

        <div className="mt-4">
          <h1 className="text-2xl font-semibold sm:text-3xl">{fullName(firstName, lastName)}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-fg-muted">
            {username && <span className="font-mono text-fg">@{username}</span>}
            {username && profession && <span aria-hidden>·</span>}
            {profession && <span>{profession}</span>}
          </p>
          {bio && bio !== "No Bio" && <p className="mt-3 max-w-2xl text-base leading-relaxed text-fg">{bio}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            {stats && stats.length > 0 && (
              <dl className="flex flex-wrap items-center gap-x-5 gap-y-1">
                {stats.map((s) => (
                  <div key={s.label} className="flex items-baseline gap-1.5">
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="text-sm">
                      <span className="font-semibold tabular-nums text-fg">{formatCompact(s.value)}</span>{" "}
                      <span className="text-fg-muted">{s.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <SocialLinks links={socialLinks} size="sm" />
          </div>
        </div>
      </div>
    </header>
  );
}

export default ProfileHeader;
