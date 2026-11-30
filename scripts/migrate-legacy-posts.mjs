/**
 * Backfill fields added by the revamp on posts/users created before it.
 * Idempotent. Usage: node scripts/migrate-legacy-posts.mjs
 */
import mongoose from "mongoose";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const envFile = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
const env = Object.fromEntries(
  envFile
    .split("\n")
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")];
    })
);

const stripHtml = (html = "") => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const readingTime = (html) => Math.max(1, Math.round(stripHtml(html).split(/\s+/).filter(Boolean).length / 220));
const slugify = (s = "") =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/[\s-]+/g, "-").slice(0, 80);

await mongoose.connect(env.MONGODB_URI);
const db = mongoose.connection.db;

const posts = db.collection("posts");
const legacy = await posts.find({ status: { $exists: false } }).toArray();
for (const p of legacy) {
  await posts.updateOne(
    { _id: p._id },
    {
      $set: {
        status: "published",
        publishedAt: p.createdAt ?? new Date(),
        readingTime: readingTime(p.content),
        slug: slugify(p.title),
        subtitle: "",
        coverAlt: "",
        tags: [],
        category: "",
        seoTitle: "",
        seoDescription: "",
        views: p.views ?? 0,
        reads: p.reads ?? 0,
        scheduledAt: null,
        bookmarksCount: 0,
        versions: [],
      },
    }
  );
}
console.log(`Posts backfilled: ${legacy.length}`);

// Comments without a parent field → null (root)
const c = await posts.updateMany({ "comments.parent": { $exists: false }, "comments.0": { $exists: true } }, { $set: { "comments.$[el].parent": null } }, {
  arrayFilters: [{ "el.parent": { $exists: false } }],
});
console.log(`Comment parents normalised on ${c.modifiedCount} posts`);

const users = db.collection("users");
const u = await users.updateMany(
  { followers: { $exists: false } },
  {
    $set: {
      followers: [],
      following: [],
      bookmarks: [],
      readingHistory: [],
      notificationPrefs: { comments: true, follows: true, likes: true, email: false },
      "socialLinks.website": "",
      "socialLinks.github": "",
    },
  }
);
console.log(`Users backfilled: ${u.modifiedCount}`);

await mongoose.disconnect();
