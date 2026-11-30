import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/libs/dbConn";
import { decrypt } from "@/libs/session";
import { getSessionUserFromRequest } from "@/libs/auth";
import User from "@/models/user";

function cleanUrl(v: unknown): string {
  if (typeof v !== "string") return "";
  const s = v.trim().slice(0, 300);
  if (!s) return "";
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
}

/**
 * PUT /api/profile  body: { firstName?, lastName?, profession?, bio?, socialLinks? }
 * socialLinks accepts facebook, twitter, linkedin, website, github.
 * Response: { message: "User Login Successfully" } (unchanged) plus `user`.
 */
export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const { firstName, lastName, profession, socialLinks, bio } = await req.json();

    // Session: header set by middleware, falling back to the cookie
    const authHeader = req.headers.get("x-auth-user-middleware");
    const session = authHeader ? await decrypt(authHeader) : await getSessionUserFromRequest(req);
    if (!session?._id) return NextResponse.json({ error: "User Not Auth" }, { status: 400 });

    const user = await User.findById(session._id);
    if (!user) return NextResponse.json({ error: "User Not there" }, { status: 400 });

    if (typeof firstName === "string" && firstName.trim()) user.firstName = firstName.trim().slice(0, 50);
    if (typeof lastName === "string" && lastName.trim()) user.lastName = lastName.trim().slice(0, 50);
    if (typeof bio === "string") user.bio = bio.trim().slice(0, 500) || user.bio;
    if (typeof profession === "string" && profession.trim()) user.profession = profession.trim().slice(0, 80);
    if (socialLinks && typeof socialLinks === "object") {
      user.socialLinks = {
        facebook: cleanUrl(socialLinks.facebook ?? user.socialLinks?.facebook),
        twitter: cleanUrl(socialLinks.twitter ?? user.socialLinks?.twitter),
        linkedin: cleanUrl(socialLinks.linkedin ?? user.socialLinks?.linkedin),
        website: cleanUrl(socialLinks.website ?? user.socialLinks?.website),
        github: cleanUrl(socialLinks.github ?? user.socialLinks?.github),
      };
    }

    try {
      await user.save();
    } catch (err) {
      const message = err instanceof Error ? err.message.replace("User validation failed:", "").trim() : "Could not save profile";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    return NextResponse.json(
      {
        message: "User Login Successfully",
        user: {
          firstName: user.firstName,
          lastName: user.lastName,
          bio: user.bio,
          profession: user.profession,
          socialLinks: user.socialLinks,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Internal Server Error." }, { status: 500 });
  }
}
