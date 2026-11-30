# Belogoo

An editorial blogging platform built with Next.js 15 (App Router), React 19, Tailwind CSS 3, Mongoose and a Tiptap block editor. Publishers write and publish stories; readers read, like, bookmark, comment and follow.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
```

Node 20+ is required. On Windows, clone with long paths enabled:

```bash
git clone -c core.longpaths=true <repo-url>
```

### Environment

Create `.env.local` (git-ignored):

```
SMTP_SERVER_HOST=smtp.gmail.com
SMTP_SERVER_USERNAME=you@gmail.com
SMTP_SERVER_PASSWORD="app password"
SITE_MAIL_RECIEVER=you@gmail.com

CLOUD_NAME=...
CLOUD_API_KEY=...
CLOUD_API_SECRET=...

MONGODB_URI="mongodb+srv://..."

SESSION_SECRET=<64 random hex chars>
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_URL=http://localhost:3000
```

`SESSION_SECRET` signs the login JWT. `NEXT_PUBLIC_URL` is used for metadata and share links and must be set.

### Scripts

| Command | What it does |
|---|---|
| `node scripts/seed-posts.mjs` | Inserts 20 sample sports/technology posts across existing verified users. Safe to rerun. `--reset` removes them first. |
| `node scripts/migrate-legacy-posts.mjs` | Backfills fields added by the revamp (status, publishedAt, readingTime, slug, follow/bookmark arrays) on older documents. Idempotent. |

## Project layout

```
app/
  components/
    ui/          Button, Input, Dialog, DropdownMenu, Tabs, Toast, Skeleton, EmptyState, ...
    layout/      Navbar, Footer, SearchBox, NotificationsMenu, ErrorView
    theme/       ThemeProvider (light/dark/system + reader font scale), ThemeToggle
    post/        PostCard, LikeButton, BookmarkButton, FollowButton
    editor/      Tiptap editor, slash menu, bubble toolbar, cover crop, publish panel
    article/     Reading page: progress bar, TOC, enhancer, comments, share, author card
    home/        Feed, tabs, sidebar, search filters
    dashboard/   Stats, charts, posts table, comment moderation
    profile/     Avatar uploader, profile form, social links
  api/           Route handlers (see below)
libs/            auth, session, dbConn, cloudinary, sanitize, posts, notify, utils
models/          Post, User, Notification, FeedBack, OtpToken
```

## Design system

Colour tokens are CSS variables in `app/globals.css` (RGB triplets) exposed through `tailwind.config.ts` as semantic names: `canvas`, `surface`, `raised`, `sunken`, `fg`, `fg-muted`, `fg-subtle`, `edge`, `edge-strong`, `accent`, `accent-soft`, `accent-fg`, `danger`, `success`, `warning`, `info`. Dark mode is class-based (`.dark` on `<html>`), set before paint by an inline script and persisted in `localStorage("theme")`.

Fonts: Newsreader (serif, titles and article body), Geist Sans (UI), Geist Mono (code). Article typography lives in the `.prose.prose-article` classes.

## Routes

| Page | Purpose |
|---|---|
| `/` | Landing |
| `/home` | Feed (Latest / Trending / Following, categories) |
| `/home/[id]` | Article |
| `/home/[id]/edit` | Edit story (owner/admin) |
| `/post` | New story |
| `/search`, `/tag/[tag]` | Discovery |
| `/author/[id]` | Public author profile |
| `/profile`, `/settings`, `/library` | Account |
| `/dashboard`, `/dashboard/posts`, `/dashboard/posts/[id]`, `/dashboard/comments` | Publisher dashboard |
| `/mypost` | My posts list |
| `/admin/*` | Admin (role 1) |
| `/signin`, `/signup`, `/otp`, `/password/email`, `/password/confirmation` | Auth |

## API

Existing routes keep their original request and response shapes. New fields and routes are additive.

| Route | Notes |
|---|---|
| `POST /api/post` | multipart; original fields plus optional `subtitle, status, scheduledAt, tags, category, slug, seoTitle, seoDescription, coverAlt, thumbnailUrl` |
| `GET/PUT/DELETE /api/post/[id]` | owner or admin; `PUT` also accepts `restoreVersion` |
| `POST /api/post/[id]/like`, `.../bookmark` | toggle |
| `POST /api/post/[id]/view` | `{type: "view" \| "read"}`, public |
| `POST /api/post/bulk` | `{ids, action}` publish / unpublish / private / public / delete |
| `POST/DELETE /api/post/comment` | `parentId` for replies; delete allowed for author, post owner, admin |
| `GET /api/search` | `q, tag, category, author, sort, page, limit, following=1` |
| `POST /api/upload` | editor image upload → `{url}` |
| `GET/PUT /api/notifications` | list, mark read |
| `POST /api/user/[id]/follow` | toggle |
| `PUT /api/user/preferences` | notification prefs, username |
| `PUT /api/profile`, `PUT /api/profile/photo` | profile fields, avatar |
| `GET/DELETE /api/admin/user`, `GET /api/admin/post` | admin only |

Unauthenticated calls to protected API routes receive `401` JSON (not a redirect).

## Security notes

- Rendered post HTML is sanitized with DOMPurify (`libs/sanitize.ts`) using an allow-list; iframes are limited to known embed hosts.
- Every mutating route checks ownership or admin role.
- Session cookie is `httpOnly`, `secure`, `sameSite=lax`, 1 day.
