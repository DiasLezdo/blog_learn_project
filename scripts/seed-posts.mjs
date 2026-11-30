/**
 * Seed 20 sample posts (sports + technology) across the existing users.
 * Usage:  node scripts/seed-posts.mjs            (inserts missing posts)
 *         node scripts/seed-posts.mjs --reset    (deletes previously seeded posts first)
 * Safe to rerun: posts are matched by title.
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
if (!env.MONGODB_URI) throw new Error("MONGODB_URI missing in .env.local");

const img = (id) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

const stripHtml = (html) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const readingTime = (html) => Math.max(1, Math.round(stripHtml(html).split(/\s+/).length / 220));
const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, 80);

const callout = (type, text) =>
  `<div class="callout" data-type="${type}"><p>${text}</p></div>`;
const code = (lang, src) =>
  `<pre><code class="language-${lang}">${src.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`;

const POSTS = [
  // ───────────────────────── TECHNOLOGY ─────────────────────────
  {
    title: "Why Your Next.js App Feels Slow (and the Three Fixes That Actually Matter)",
    subtitle: "Most performance advice is noise. These are the levers that move Core Web Vitals.",
    description:
      "Server components, image discipline, and a honest look at your bundle. A practical tour of the three changes that made the biggest difference in a real app.",
    category: "Programming",
    tags: ["nextjs", "performance", "react", "webdev"],
    cover: "1555066931-4365d14bab8c",
    coverAlt: "Lines of code glowing on a dark monitor",
    content: `
<p>Every few months someone posts a Lighthouse screenshot with a red 38 and asks what went wrong. Nine times out of ten the answer is not exotic. It is the same three things, in the same order.</p>
<h2>1. You are shipping JavaScript you never run</h2>
<p>Open the network tab, filter by JS, and sort by size. If the first-load bundle is north of 300&nbsp;KB, you have a client component problem. The App Router makes it easy to mark a whole tree as <code>"use client"</code> when only one button needs interactivity.</p>
<p>The fix is boring: push the <code>"use client"</code> boundary down to the leaf. A server component can render a client button; a client component cannot render a server one.</p>
${code("tsx", `// Before: the whole card is client-side
"use client";
export function PostCard({ post }) { /* ...fetches, state, etc. */ }

// After: only the interactive bit is client-side
export function PostCard({ post }) {
  return (
    <article>
      <h2>{post.title}</h2>
      <LikeButton postId={post._id} />   {/* "use client" lives in here */}
    </article>
  );
}`)}
<h2>2. Images without <code>sizes</code> are a lie to the browser</h2>
<p><code>next/image</code> only saves bandwidth if it knows how wide the image will render. Without a <code>sizes</code> attribute it assumes <em>full viewport width</em> and serves a 1600px asset to a 320px card.</p>
<ul><li>Cards in a 3-column grid: <code>sizes="(max-width: 640px) 100vw, 33vw"</code></li><li>Hero images: mark exactly one with <code>priority</code></li><li>Everything else: leave lazy loading on</li></ul>
${callout("info", "A quick test: resize the window and watch the Network tab. If the same image URL keeps loading, your sizes attribute is doing nothing.")}
<h2>3. Fonts are blocking paint</h2>
<p>Self-host through <code>next/font</code>, set <code>display: "swap"</code>, and only load the weights you use. A variable font with two axes is usually smaller than three static weights.</p>
<blockquote><p>Performance is a budget, not a feature. Spend it where readers can feel it.</p></blockquote>
<p>Do these three first. Then measure again before touching anything clever.</p>`,
  },
  {
    title: "A Gentle Introduction to Vector Databases",
    subtitle: "What embeddings are, why cosine similarity works, and when you do not need any of it.",
    description:
      "Vector search sounds intimidating until you see it as nearest-neighbour lookup over lists of numbers. A plain-language walkthrough with a tiny working example.",
    category: "Technology",
    tags: ["ai", "databases", "search", "machinelearning"],
    cover: "1518770660439-4636190af475",
    coverAlt: "Close-up of a circuit board with blue traces",
    content: `
<p>Here is the whole idea in one sentence: turn things into lists of numbers so that <em>similar things end up close together</em>, then ask the database for the closest neighbours.</p>
<h2>Embeddings are just coordinates</h2>
<p>An embedding model takes text (or an image, or audio) and returns a fixed-length array of floats. Sentences that mean roughly the same thing land in roughly the same region of that space. That is the entire trick.</p>
${code("python", `from openai import OpenAI
client = OpenAI()
vec = client.embeddings.create(model="text-embedding-3-small", input="goalkeeper gloves").data[0].embedding
print(len(vec))  # 1536`)}
<h2>Similarity is an angle, not a distance</h2>
<p>Most systems use cosine similarity, which compares the <strong>direction</strong> of two vectors and ignores their length. Two long reviews and one short tweet about the same product still point the same way.</p>
<table><thead><tr><th>Measure</th><th>Range</th><th>Good for</th></tr></thead><tbody><tr><td>Cosine</td><td>-1 to 1</td><td>Text, normalised vectors</td></tr><tr><td>Dot product</td><td>unbounded</td><td>When magnitude carries meaning</td></tr><tr><td>Euclidean</td><td>0 to ∞</td><td>Images, geometry</td></tr></tbody></table>
<h2>When you do not need one</h2>
${callout("warning", "Under about 100k vectors, a numpy array and a brute-force loop is faster to build, easier to debug, and often fast enough. Reach for a dedicated database when you need filtering, updates, or multi-tenant isolation.")}
<p>Start with the simplest thing that answers the question. Vector databases are a scaling tool, not a starting point.</p>`,
  },
  {
    title: "I Rewrote Our Auth in Plain Cookies and Nothing Bad Happened",
    subtitle: "A JWT in an httpOnly cookie, a middleware check, and a lot less code.",
    description:
      "We replaced a third-party auth SDK with sixty lines of jose and a cookie. Here is what we kept, what we dropped, and the two mistakes we made on the way.",
    category: "Programming",
    tags: ["security", "nextjs", "authentication"],
    cover: "1550751827-4bd374c3f58b",
    coverAlt: "Padlock resting on a laptop keyboard",
    content: `
<p>Auth libraries solve problems you may not have. Ours added 180&nbsp;KB to the bundle and a config file nobody understood. We swapped it for a signed cookie.</p>
<h2>The shape of it</h2>
<ol><li>User posts credentials to <code>/api/user/login</code>.</li><li>Server verifies the bcrypt hash, signs a short JWT with <code>jose</code>, and sets it as an <code>httpOnly</code>, <code>sameSite=lax</code>, <code>secure</code> cookie.</li><li>Middleware checks for the cookie on protected paths and returns <strong>401 JSON for API routes</strong>, a redirect for pages.</li></ol>
${code("ts", `export async function encrypt(payload: JWTPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(encodedKey);
}`)}
<h2>Mistake one: redirecting fetch calls</h2>
<p>Our first middleware redirected <em>every</em> unauthenticated request to the sign-in page, including <code>fetch</code> calls from the browser. The client then tried to <code>JSON.parse</code> an HTML page. Return JSON for anything under <code>/api</code>.</p>
<h2>Mistake two: trusting the cookie for authorisation</h2>
${callout("danger", "A valid session proves who the user is, not what they may do. Every mutating route still has to check ownership: is this the post's author, or an admin?")}
<p>Sixty lines later we have auth we can read in one sitting. That alone was worth the afternoon.</p>`,
  },
  {
    title: "The Case for Boring Databases",
    subtitle: "Postgres and Mongo will outlive the framework you chose this year.",
    description:
      "Every team eventually ships the shiny new datastore and quietly migrates back. A short argument for choosing the database your future self can hire for.",
    category: "Technology",
    tags: ["databases", "architecture", "opinion"],
    cover: "1544367567-0f2fcb009e0b",
    coverAlt: "Rows of servers in a data centre with blue lights",
    content: `
<p>I have watched three companies adopt a database because of a conference talk. All three migrated off it within two years. None of them wrote a blog post about that part.</p>
<h2>What boring buys you</h2>
<ul><li><strong>Hiring.</strong> Every backend engineer has used Postgres or MongoDB. Few have used your graph-native, edge-replicated, Rust-powered darling.</li><li><strong>Tooling.</strong> Backups, migrations, ORMs, observability. Boring databases have a decade of answers to questions you have not asked yet.</li><li><strong>Failure modes you can Google.</strong> At 3am, a known error message is worth more than a 10x benchmark.</li></ul>
<blockquote><p>Choose boring technology. Spend your innovation tokens on the product, not the plumbing.</p></blockquote>
<h2>But what about scale?</h2>
<p>You are not at scale. Almost nobody is. A single well-indexed Postgres instance on a mid-size box serves tens of thousands of requests per second. Mongo Atlas handles the replication conversation for you.</p>
${callout("success", "A good index beats a new database. Run EXPLAIN before you run a migration.")}
<p>When you truly outgrow the boring option, you will have the revenue to hire the person who knows the exciting one.</p>`,
  },
  {
    title: "Designing a Dark Mode That Doesn't Look Like a Bug",
    subtitle: "Tokens, elevation, and why pure black is almost always wrong.",
    description:
      "Dark mode is not inverted light mode. A practical checklist for colour tokens, surfaces, shadows, and contrast that reads well at midnight.",
    category: "Design",
    tags: ["design", "css", "accessibility", "darkmode"],
    cover: "1504384308090-c894fdcc538d",
    coverAlt: "Laptop on a desk showing a dark interface",
    content: `
<p>The first dark theme most teams ship is <code>filter: invert(1)</code> with extra steps. It looks fine in a screenshot and terrible in use. The difference is a handful of rules.</p>
<h2>Rule 1: Semantic tokens, not colour names</h2>
<p>If your CSS says <code>bg-gray-900</code> you have already lost. Name the <em>role</em>: canvas, surface, raised, fg, fg-muted, edge, accent. Then redefine the roles in dark mode.</p>
${code("css", `:root { --c-canvas: 250 249 247; --c-surface: 255 255 255; }
.dark  { --c-canvas: 12 12 11;    --c-surface: 22 22 21; }
.card  { background: rgb(var(--c-surface) / 1); }`)}
<h2>Rule 2: Elevation is lightness, not shadow</h2>
<p>Shadows vanish on dark backgrounds. Surfaces that sit "higher" should be slightly <strong>lighter</strong> than the canvas. Keep a three-step ladder: canvas, surface, raised.</p>
<h2>Rule 3: Pure black and pure white hurt</h2>
<p>#000 on #fff text vibrates. Use an off-black canvas (#0c0c0b) and off-white text (#ecebe8). Mute secondary text to around 65% luminance.</p>
<h2>Rule 4: Check contrast in both themes</h2>
<table><thead><tr><th>Pair</th><th>Light</th><th>Dark</th></tr></thead><tbody><tr><td>Body text on canvas</td><td>15.3:1</td><td>16.1:1</td></tr><tr><td>Muted text on surface</td><td>6.2:1</td><td>7.4:1</td></tr><tr><td>Accent on canvas</td><td>5.5:1</td><td>10.8:1</td></tr></tbody></table>
${callout("info", "WCAG AA needs 4.5:1 for body text and 3:1 for large text. Test the muted colour, not the primary one. That is where most themes fail.")}
<p>Ship the toggle only when both themes pass. A bad dark mode is worse than none.</p>`,
  },
  {
    title: "Five Terminal Habits That Saved Me an Hour a Day",
    subtitle: "None of them require a new shell, a new font, or a dotfiles repo.",
    description:
      "Small, unglamorous command-line habits that compound. Directory jumping, history search, aliases that respect muscle memory, and one git trick.",
    category: "Programming",
    tags: ["productivity", "terminal", "git", "tools"],
    cover: "1461749280684-dccba630e2f6",
    coverAlt: "Monitor showing a terminal with colourful code",
    content: `
<p>I am suspicious of productivity posts, so here is the test I applied: would I notice if the habit vanished tomorrow? These five pass.</p>
<h2>1. Reverse history search</h2>
<p><kbd>Ctrl</kbd>+<kbd>R</kbd> then type a fragment. Press again to cycle. I have not retyped a long <code>docker run</code> in years.</p>
<h2>2. Jump, don't cd</h2>
<p>Tools like <code>zoxide</code> learn where you go. <code>z blog</code> takes me to the project without a path. Install once, forget it exists, enjoy forever.</p>
<h2>3. Aliases that extend, not replace</h2>
${code("bash", `alias gs='git status -sb'
alias gl='git log --oneline --graph -20'
alias gcm='git commit -m'`)}
<p>Keep the original command reachable. Muscle memory should still work on a colleague's machine.</p>
<h2>4. The git stash you can find later</h2>
<p><code>git stash push -m "wip: editor autosave"</code>. Named stashes are the difference between a safety net and a landfill.</p>
<h2>5. One scratch directory</h2>
<p>Every experiment goes in <code>~/scratch/YYYY-MM-DD-name</code>. Old ones get deleted monthly without guilt.</p>
${callout("success", "The theme across all five: reduce the cost of coming back to something. Context switching is where the hour goes.")}`,
  },
  {
    title: "What I Learned Shipping a Rich Text Editor",
    subtitle: "ProseMirror is the right abstraction. It just takes a week to see why.",
    description:
      "Replacing a WYSIWYG widget with a block editor taught me more about documents than a decade of textarea forms. Notes on schemas, commands, and sanitising HTML.",
    category: "Programming",
    tags: ["editor", "tiptap", "react", "webdev"],
    cover: "1498050108023-c5249f4df085",
    coverAlt: "Person typing on a laptop with code on screen",
    content: `
<p>For a long time our editor was a thin wrapper around <code>contenteditable</code> and hope. Pasting from Word produced HTML archaeology. Undo was a coin flip. We moved to a ProseMirror-based editor and the whole mental model changed.</p>
<h2>A document is a tree, not a string</h2>
<p>ProseMirror holds a strictly-typed tree. A paragraph cannot contain a heading. A list item must contain a block. When the schema forbids a state, the editor <strong>cannot reach it</strong>. Most of our old bugs were states the string allowed and the UI did not.</p>
<h2>Commands compose</h2>
${code("ts", `editor.chain().focus().toggleHeading({ level: 2 }).run();
editor.chain().focus().setImage({ src, alt }).run();`)}
<p>Every button, shortcut and slash command calls the same command. The slash menu is just a different way to pick one.</p>
<h2>Sanitise on the way out, every time</h2>
<p>The editor's HTML is user input. We run it through DOMPurify at render time with an explicit allow-list: data attributes for alignment and callout types, iframes only from known hosts, no inline styles.</p>
${callout("warning", "Never trust your own editor's output. A browser extension, a pasted snippet, or an old record can all put a script tag in your database.")}
<h2>What surprised me</h2>
<ul><li>Markdown shortcuts come almost free from input rules.</li><li>Collaborative editing is a plugin, not a rewrite.</li><li>The hardest part was the toolbar's design, not the engine.</li></ul>
<p>If you are still fighting a contenteditable, stop. The abstraction exists.</p>`,
  },
  {
    title: "Observability for Small Teams: Logs, Then Metrics, Then Nothing Else",
    subtitle: "You do not need the full three pillars to sleep at night.",
    description:
      "Tracing is wonderful and you probably cannot afford it yet. A minimal observability setup for a two-person team that still catches the 3am incidents.",
    category: "Technology",
    tags: ["devops", "monitoring", "startup"],
    cover: "1551288049-bebda4e38f71",
    coverAlt: "Analytics dashboard with charts on a laptop screen",
    content: `
<p>The observability industry wants you to buy traces, metrics and logs on day one. Day one you have four users and an error you cannot reproduce. Here is the order that worked for us.</p>
<h2>Step 1: Structured logs with a request id</h2>
<p>Log JSON, not sentences. Attach a request id to every line. That alone turns "it broke for someone" into a timeline.</p>
${code("json", `{"level":"error","reqId":"c8f1","route":"/api/post","msg":"upload failed","err":"File too large"}`)}
<h2>Step 2: Four metrics, one dashboard</h2>
<ul><li>Request rate</li><li>Error rate (5xx / total)</li><li>p95 latency</li><li>Database connection count</li></ul>
<p>Alert on error rate and p95 only. Everything else is a chart you look at on Fridays.</p>
<h2>Step 3: Stop</h2>
${callout("info", "Add tracing when a request crosses more than two services and you cannot tell which one is slow. Before that, logs with a request id answer the same question for free.")}
<blockquote><p>The best monitoring is the one somebody actually reads.</p></blockquote>`,
  },
  {
    title: "TypeScript Generics Without the Headache",
    subtitle: "Start from the call site, not the type signature.",
    description:
      "Generics click once you write the usage first and let the compiler tell you the shape. Three patterns that cover ninety percent of real application code.",
    category: "Programming",
    tags: ["typescript", "javascript", "tutorial"],
    cover: "1515879218367-8466d910aaa4",
    coverAlt: "Code editor with TypeScript on a dark theme",
    content: `
<p>Most generic signatures look scary because people write the signature first. Flip it: write the call you want, then make it compile.</p>
<h2>Pattern 1: Preserve the input type</h2>
${code("ts", `function first<T>(items: T[]): T | undefined {
  return items[0];
}
const n = first([1, 2, 3]);      // number | undefined
const s = first(["a", "b"]);     // string | undefined`)}
<h2>Pattern 2: Constrain to a shape</h2>
${code("ts", `function byId<T extends { _id: string }>(items: T[], id: string) {
  return items.find((i) => i._id === id);
}`)}
<p><code>extends</code> is a promise about what <code>T</code> has, not a class hierarchy.</p>
<h2>Pattern 3: Infer from a key</h2>
${code("ts", `function pluck<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
pluck({ title: "Hi", views: 3 }, "views"); // number`)}
${callout("success", "If a generic needs more than two type parameters, the function is probably doing two jobs. Split it.")}
<p>That is the whole toolbox for everyday code. Save conditional types for library authors.</p>`,
  },
  {
    title: "The Quiet Return of Server-Rendered Apps",
    subtitle: "We spent a decade moving logic to the browser. Now it is coming home.",
    description:
      "Streaming, partial hydration and server components have made the old model new again. A look at why the pendulum swung back and what it means for how we build.",
    category: "Technology",
    tags: ["webdev", "architecture", "react", "history"],
    cover: "1519389950473-47ba0277781c",
    coverAlt: "Team working on laptops around a wooden table",
    content: `
<p>In 2014 the future was obvious: the server would return JSON, and the browser would do everything else. Ten years later the fastest sites on the web render HTML on the server again. What happened?</p>
<h2>The cost moved to the user's device</h2>
<p>A single-page app pushes parsing, rendering and data-fetching onto whatever phone the reader has. On a two-year-old mid-range Android that is a multi-second tax before the first word appears.</p>
<h2>Streaming changed the trade-off</h2>
<p>Old server rendering was all-or-nothing: wait for every query, then send the page. Streaming lets the shell arrive instantly and the slow parts fill in. You get the first paint of a static site with the data of a dynamic one.</p>
<h2>Components can be either</h2>
<p>Server components render once, on the server, and never ship their code. Client components hydrate for interactivity. The boundary is a single directive, which is exactly as much ceremony as the idea deserves.</p>
${callout("info", "The mental shift: default to the server, opt in to the client. Most of a blog is text that never changes after it loads.")}
<blockquote><p>Everything old is new again, but this time with a better cache.</p></blockquote>
<p>The browser is still the best runtime for interaction. It was just never the best place to assemble a page.</p>`,
  },
  // ───────────────────────── SPORTS ─────────────────────────
  {
    title: "How Modern Full-Backs Became the Most Important Players on the Pitch",
    subtitle: "From defensive afterthought to playmaker: the tactical shift of the last decade.",
    description:
      "Inverted full-backs, overlapping runs, and the numbers behind why coaches now build attacks from the flanks. A tactical explainer for the curious fan.",
    category: "Sports",
    tags: ["football", "tactics", "soccer"],
    cover: "1579952363873-27f3bade9f55",
    coverAlt: "Footballer striking the ball on a floodlit pitch",
    content: `
<p>Twenty years ago a full-back's job was simple: stop the winger, clear the ball, do not get noticed. Today the position carries more of the creative load than most midfielders. Three changes made that happen.</p>
<h2>1. The width problem</h2>
<p>As wingers moved inside to play as inverted forwards, somebody had to provide width. The full-back inherited the touchline and, with it, the crosses, the overlaps and the one-twos.</p>
<h2>2. The inverted full-back</h2>
<p>Pep Guardiola's innovation was to bring the full-back <em>inside</em> during possession, forming a box in midfield. It gives the team an extra passer in the centre and protects against counter-attacks.</p>
<ul><li>Extra body in midfield build-up</li><li>Shorter recovery distance when possession is lost</li><li>Winger stays high and wide, pinning the opposing full-back</li></ul>
<h2>3. The data agreed</h2>
<table><thead><tr><th>Season</th><th>Avg. full-back touches in final third</th><th>Assists from full-backs</th></tr></thead><tbody><tr><td>2012-13</td><td>11.4</td><td>6.1%</td></tr><tr><td>2023-24</td><td>19.8</td><td>14.7%</td></tr></tbody></table>
${callout("info", "Figures are league-wide averages across Europe's top five leagues and are illustrative.")}
<blockquote><p>Find me a full-back who can play in midfield and I will find you a title.</p></blockquote>
<p>The next evolution is already visible: full-backs who start matches as centre-backs and finish them as number eights.</p>`,
  },
  {
    title: "The 10K Training Plan I Wish Someone Had Given Me",
    subtitle: "Eight weeks, four runs a week, no app subscription required.",
    description:
      "A beginner-friendly 10K plan built around easy miles, one tempo run and a long run. Includes the pacing mistake almost every first-timer makes.",
    category: "Sports",
    tags: ["running", "training", "fitness", "beginners"],
    cover: "1552674605-db6ffd4facb5",
    coverAlt: "Runner on an open road at sunrise",
    content: `
<p>I ran my first 10K far too fast for the first three kilometres and walked the last two. This plan is the one I built afterwards, and it got six friends to the finish line without that experience.</p>
<h2>The weekly shape</h2>
<ul><li><strong>Easy run</strong> (30–40 min): conversational pace. If you cannot talk, slow down.</li><li><strong>Tempo run</strong> (20 min at "comfortably hard"): the only hard day.</li><li><strong>Easy run</strong> (30 min)</li><li><strong>Long run</strong>: starts at 5K, grows 1K a week to 11K.</li></ul>
<h2>The pacing mistake</h2>
<p>Adrenaline makes the first kilometre feel free. It is not free. Start 15 seconds per kilometre <em>slower</em> than your goal pace and let the race come to you.</p>
<table><thead><tr><th>Week</th><th>Long run</th><th>Total km</th></tr></thead><tbody><tr><td>1</td><td>5</td><td>18</td></tr><tr><td>4</td><td>8</td><td>25</td></tr><tr><td>7</td><td>11</td><td>31</td></tr><tr><td>8 (race)</td><td>10</td><td>22</td></tr></tbody></table>
${callout("warning", "Never add distance and speed in the same week. Pick one.")}
<h2>Gear</h2>
<p>Shoes that fit. That is the list. Watches, gels and compression socks can wait until you know you enjoy this.</p>
<p>Week eight, line up near the back, and smile at kilometre three. You will pass those people later.</p>`,
  },
  {
    title: "Why the Three-Point Line Changed Everything",
    subtitle: "Basketball's most important rule is a painted arc.",
    description:
      "From a gimmick to the centre of modern offence: how the three-pointer rewired basketball strategy, player development and even what a 'big man' means.",
    category: "Sports",
    tags: ["basketball", "nba", "analytics"],
    cover: "1546519638-68e109498ffc",
    coverAlt: "Basketball dropping through a hoop against a blue sky",
    content: `
<p>When the NBA adopted the three-point line in 1979, teams attempted about two per game. Today the league average is over thirty-five. That number explains almost every other change in the sport.</p>
<h2>Expected value wins</h2>
<p>A 35% three-pointer is worth 1.05 points per attempt. A 45% long two is worth 0.90. Once teams did that arithmetic, the mid-range jumper became an endangered species.</p>
<h2>Spacing is the real product</h2>
<p>The shot itself is only half the story. Five shooters on the floor stretch the defence so far that driving lanes open up. The three-pointer makes the <em>layup</em> easier.</p>
<ul><li>Centres learned to shoot or lost minutes</li><li>Post-ups fell from 15% of possessions to under 5%</li><li>Pace rose because transition threes are the best shot in the game</li></ul>
${callout("info", "The 'four-out, one-in' offence is now the default at every level, from the NBA to high school.")}
<h2>What comes next</h2>
<p>Rule-makers in some leagues are discussing moving the line back or adding a four-point arc. Whatever they choose, the lesson holds: change the geometry and you change the game.</p>
<blockquote><p>The best shot in basketball is the open one. The three just made more of them.</p></blockquote>`,
  },
  {
    title: "Inside the Marginal Gains Culture of Track Cycling",
    subtitle: "Skin suits, sleep coaches and a thousand one-percent improvements.",
    description:
      "How a philosophy of tiny, measurable improvements turned a middling cycling programme into a dynasty, and what it quietly got wrong along the way.",
    category: "Sports",
    tags: ["cycling", "olympics", "performance"],
    cover: "1434596922112-19c563067271",
    coverAlt: "Cyclists racing in a tight group on a road",
    content: `
<p>The phrase "marginal gains" entered the sporting vocabulary through a cycling programme that went from one gold medal in a century to dominating the velodrome. The idea is simple to state and brutal to practise.</p>
<h2>The principle</h2>
<p>Break every element of performance into parts. Improve each part by one percent. The compounding effect is enormous.</p>
<ul><li>Heated shorts to keep muscles warm between races</li><li>Riders bringing their own pillows to hotels</li><li>Hand-washing protocols to cut illness days</li><li>Wind-tunnel testing of helmet shapes for each rider's head</li></ul>
<h2>What the story leaves out</h2>
<p>Marginal gains works <strong>after</strong> the big things are right: talent identification, coaching, funding, and a track to train on. One percent of nothing is nothing.</p>
${callout("warning", "The danger is optimising the trivial because it is measurable while ignoring the fundamental because it is hard.")}
<h2>The transferable lesson</h2>
<p>Audit everything, change one thing at a time, measure, keep what works. It is a process, not a magic phrase. It also applies to the software team down the hall.</p>`,
  },
  {
    title: "A Beginner's Guide to Watching Test Cricket",
    subtitle: "Five days, two innings each, and more drama than it sounds.",
    description:
      "Test cricket rewards patience with stories no other sport can tell. What to watch for, how a draw can be thrilling, and the three moments that decide most matches.",
    category: "Sports",
    tags: ["cricket", "beginners", "explainer"],
    cover: "1540747913346-19e32dc3e97e",
    coverAlt: "Cricket ground on a bright day seen from the stands",
    content: `
<p>People who do not watch Test cricket think nothing happens for five days. People who do watch it know the opposite problem: too much is happening, slowly, and all of it matters.</p>
<h2>The format in one paragraph</h2>
<p>Each team bats twice. The side with more total runs wins. If the fifth day ends before the fourth innings is complete, it is a draw, no matter the score. That last rule is the source of all the tension.</p>
<h2>What to watch for</h2>
<ol><li><strong>The new ball.</strong> The first 20 overs of each innings, when the ball swings and wickets fall.</li><li><strong>Day three.</strong> The pitch starts to break up and spin bowlers come alive.</li><li><strong>The declaration.</strong> A captain ends their innings early to leave enough time to bowl the other side out. Get it wrong and you lose a match you were winning.</li></ol>
${callout("info", "A draw is not a tie. It is often a heroic escape by the batting side, and crowds cheer it like a win.")}
<h2>Where to start</h2>
<p>Pick one series, watch the last session of each day, and read the morning report. In a week you will have opinions about field placements. There is no cure.</p>`,
  },
  {
    title: "The Science of the Perfect Tennis Serve",
    subtitle: "Kinetic chains, pronation and why toss height matters more than power.",
    description:
      "The serve is the only shot a player controls completely. A biomechanics-flavoured breakdown of the motion, the common faults, and a drill for each one.",
    category: "Sports",
    tags: ["tennis", "technique", "biomechanics"],
    cover: "1517466787929-bc90951d0974",
    coverAlt: "Tennis player mid-serve on a clay court",
    content: `
<p>A professional serve takes about 0.8 seconds from toss to contact and uses almost every joint in the body in sequence. Amateurs tend to use two: the shoulder and the hope.</p>
<h2>The kinetic chain</h2>
<p>Power starts at the ground. Legs push, hips rotate, trunk follows, shoulder, elbow, wrist, racket. Each segment hands energy to the next and stops. Skip a link and you lose speed and gain injury.</p>
<h2>The three faults I see most</h2>
<table><thead><tr><th>Fault</th><th>Symptom</th><th>Drill</th></tr></thead><tbody><tr><td>Low toss</td><td>Rushed swing, hits the net</td><td>Toss and catch at full extension, 20 reps</td></tr><tr><td>No leg drive</td><td>Arm-only serve, sore shoulder</td><td>Serve from kneeling then standing</td></tr><tr><td>No pronation</td><td>Flat, slow, little spin</td><td>Shadow swings turning the palm out at contact</td></tr></tbody></table>
<h2>Toss before pace</h2>
<p>A consistent toss at the same height and slightly in front of the body fixes half of everything else. Practise the toss alone until it lands on a coin.</p>
${callout("success", "Record yourself from the side at 240fps. The phone shows the pause at the top of the toss that you cannot feel.")}
<p>Speed comes last. Rhythm first, then placement, then spin. The radar gun can wait a year.</p>`,
  },
  {
    title: "Swimming Taught Me More About Breathing Than Yoga Did",
    subtitle: "The pool is an honest teacher. Hold your breath and you stop.",
    description:
      "Learning front crawl as an adult is a lesson in panic management. Notes on bilateral breathing, exhaling underwater, and the mental trick that finally worked.",
    category: "Sports",
    tags: ["swimming", "fitness", "mindset"],
    cover: "1530549387789-4c1017266635",
    coverAlt: "Swimmer in a lane of a bright blue pool",
    content: `
<p>I learned to swim at 31. The first month I could do one length, gasping, and then hold the wall for two minutes. The problem was never my arms. It was that I was holding my breath.</p>
<h2>Exhale underwater</h2>
<p>Every beginner inhales, puts their face down, and holds it. Then they turn to breathe and have to exhale <em>and</em> inhale in the half-second their mouth is above the water. It cannot be done. Blow bubbles the whole time your face is down. Turning to breathe becomes just an inhale.</p>
<h2>Bilateral is a rhythm, not a rule</h2>
<p>Breathing every third stroke keeps the stroke symmetrical. If you need air, breathe every second. Oxygen beats symmetry.</p>
<ul><li>Three strokes, breathe left</li><li>Three strokes, breathe right</li><li>Panic? Breathe every two until it passes</li></ul>
${callout("info", "The feeling of drowning is almost always CO2 build-up, not oxygen shortage. Exhaling fully fixes it.")}
<h2>The mental trick</h2>
<p>Count strokes, not lengths. Twenty strokes is achievable. Fifty metres is a number with fear attached. Count to twenty, touch the wall, count again.</p>
<blockquote><p>Relax, exhale, repeat. The pool does not care about your schedule.</p></blockquote>`,
  },
  {
    title: "Strength Training for People Who Hate the Gym",
    subtitle: "Three lifts, two sessions a week, done in forty minutes.",
    description:
      "You do not need a split, a programme app, or a protein brand. A minimal strength routine for busy adults, with progression rules and the form cues that matter.",
    category: "Health",
    tags: ["fitness", "strength", "health", "beginners"],
    cover: "1541534741688-6078c6bfb5c5",
    coverAlt: "Barbell loaded with plates on a gym floor",
    content: `
<p>I resisted lifting for a decade because every programme I saw had six days, four exercises per day, and a spreadsheet. Here is the one that stuck: two days, three lifts, go home.</p>
<h2>The lifts</h2>
<ol><li><strong>Squat</strong> (goblet, then barbell): 3 sets of 5</li><li><strong>Press</strong> (push-up, then dumbbell, then barbell): 3 sets of 5</li><li><strong>Hinge</strong> (Romanian deadlift): 3 sets of 5</li></ol>
<p>Add a row on day two if you like. That is the whole programme.</p>
<h2>Progression</h2>
<p>If you complete all sets with good form, add the smallest plate next time. If you fail, repeat the weight. If you fail twice, drop ten percent and climb back. That is it.</p>
<h2>Form cues that matter</h2>
<ul><li>Squat: knees track over toes, chest proud, sit between the heels.</li><li>Press: squeeze glutes, ribs down, bar over mid-foot.</li><li>Hinge: push hips back, soft knees, bar stays close to the legs.</li></ul>
${callout("warning", "Ego is the injury. The weight you can do for five clean reps is the right weight, regardless of the person next to you.")}
<p>Three months of this and stairs feel different. Six months and you will understand why people talk about it so much.</p>`,
  },
  {
    title: "How Sports Analytics Went From Spreadsheet to Boardroom",
    subtitle: "Moneyball was the start. Tracking data finished the job.",
    description:
      "From on-base percentage to optical tracking at 25 frames per second: how analytics moved from a hobbyist's spreadsheet to every front office, and where it still fails.",
    category: "Sports",
    tags: ["analytics", "data", "sports", "football"],
    cover: "1461896836934-ffe607ba8211",
    coverAlt: "Packed stadium under floodlights at night",
    content: `
<p>The first wave of sports analytics was counting better. The second wave was measuring things nobody could count. The third, happening now, is deciding what to do with all of it.</p>
<h2>Wave one: better counting</h2>
<p>Baseball led because it is a sequence of discrete events. On-base percentage turned out to predict runs better than batting average, and a small-market team built a winning roster on that gap.</p>
<h2>Wave two: tracking</h2>
<p>Optical and GPS systems now record every player's position many times per second. Expected goals, pressing intensity, and off-ball runs became measurable.</p>
${code("python", `# Expected goals: probability a shot is scored given its features
xg = model.predict_proba([[distance, angle, body_part, defenders_in_cone]])[0][1]`)}
<h2>Wave three: decisions</h2>
<p>The hard part is not the model. It is the coach who has thirty years of intuition and a job on the line. The clubs that win are the ones where the analyst and the coach share a vocabulary.</p>
<table><thead><tr><th>Metric</th><th>What it captures</th><th>What it misses</th></tr></thead><tbody><tr><td>xG</td><td>Shot quality</td><td>Finishing skill, keeper</td></tr><tr><td>PPDA</td><td>Pressing intensity</td><td>Pressing intent</td></tr><tr><td>Progressive passes</td><td>Ball movement</td><td>Decision timing</td></tr></tbody></table>
${callout("info", "Every metric is a model of the game, and every model is wrong in a way the game will eventually expose.")}
<p>Numbers do not replace the eye. They tell the eye where to look.</p>`,
  },
  {
    title: "Esports Is a Sport. Here Is the Training Schedule to Prove It",
    subtitle: "Reaction time, posture, nutrition and the burnout nobody talks about.",
    description:
      "Professional gamers train eight to ten hours a day with coaches, physios and sports psychologists. A look at what the routine actually involves and what it costs.",
    category: "Sports",
    tags: ["esports", "gaming", "training", "health"],
    cover: "1535223289827-42f1e9919769",
    coverAlt: "Person wearing a VR headset in a dark room with neon light",
    content: `
<p>The stereotype is a teenager in a basement. The reality at the top level is closer to a swimming programme: structured blocks, physical conditioning, and a retirement age in the mid-twenties.</p>
<h2>A typical day</h2>
<table><thead><tr><th>Time</th><th>Block</th></tr></thead><tbody><tr><td>09:00</td><td>Gym: mobility, wrists, shoulders, cardio</td></tr><tr><td>10:30</td><td>VOD review with coach</td></tr><tr><td>12:00</td><td>Scrims (practice matches) x4</td></tr><tr><td>16:00</td><td>Individual mechanics practice</td></tr><tr><td>18:00</td><td>Team review, strategy</td></tr><tr><td>20:00</td><td>Solo queue (optional, usually not optional)</td></tr></tbody></table>
<h2>The physical side is real</h2>
<ul><li>Repetitive strain injury ends more careers than losing does</li><li>Reaction time peaks around 24 and declines measurably after</li><li>Sleep, not caffeine, is the performance drug</li></ul>
${callout("danger", "Burnout rates in esports rival those of junior doctors. Ten-hour days with no off-season is not a training plan, it is attrition.")}
<h2>What traditional sport can teach it</h2>
<p>Periodisation. Off-seasons. Player unions. The games industry is learning in five years what athletics took a century to figure out.</p>
<blockquote><p>If it has coaches, injuries, and a transfer market, it is a sport. The argument is over.</p></blockquote>`,
  },
];

async function main() {
  const reset = process.argv.includes("--reset");
  await mongoose.connect(env.MONGODB_URI);
  const db = mongoose.connection.db;
  const users = await db.collection("users").find({ verify: true }).project({ _id: 1, firstName: 1 }).toArray();
  if (users.length === 0) throw new Error("No verified users found to attribute posts to.");
  console.log(`Users: ${users.map((u) => u.firstName).join(", ")}`);

  const posts = db.collection("posts");
  const titles = POSTS.map((p) => p.title);
  if (reset) {
    const r = await posts.deleteMany({ title: { $in: titles } });
    console.log(`Reset: removed ${r.deletedCount} seeded posts`);
  }
  const existing = new Set((await posts.find({ title: { $in: titles } }).project({ title: 1 }).toArray()).map((p) => p.title));

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const docs = [];
  POSTS.forEach((p, i) => {
    if (existing.has(p.title)) return;
    const author = users[i % users.length];
    const publishedAt = new Date(now - (120 - i * 5.5) * day - Math.floor(Math.random() * 12) * 60 * 60 * 1000);
    const views = 80 + Math.floor(Math.random() * 2400);
    const reads = Math.floor(views * (0.35 + Math.random() * 0.4));
    const others = users.filter((u) => String(u._id) !== String(author._id));
    const likes = others
      .filter(() => Math.random() > 0.35)
      .map((u) => ({ user: u._id, createdAt: new Date(publishedAt.getTime() + Math.random() * 20 * day) }));
    const comments = [];
    if (i % 3 !== 1 && others.length) {
      const c1 = others[Math.floor(Math.random() * others.length)];
      const rootId = new mongoose.Types.ObjectId();
      comments.push({
        _id: rootId,
        user: c1._id,
        text: ["Really clear write-up, thanks for this.", "Bookmarking this one. The table in the middle is gold.", "Disagree slightly with the last point, but a great read.", "This is exactly what I needed this week."][i % 4],
        parent: null,
        createdAt: new Date(publishedAt.getTime() + 2 * day),
      });
      comments.push({
        _id: new mongoose.Types.ObjectId(),
        user: author._id,
        text: "Thanks for reading! Happy to expand on any part of it.",
        parent: rootId,
        createdAt: new Date(publishedAt.getTime() + 3 * day),
      });
    }
    const content = p.content.trim();
    docs.push({
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      visible: "public",
      status: "published",
      content,
      thumbnail: img(p.cover),
      coverAlt: p.coverAlt,
      slug: slugify(p.title),
      tags: p.tags,
      category: p.category,
      seoTitle: "",
      seoDescription: "",
      readingTime: readingTime(content),
      views,
      reads,
      scheduledAt: null,
      publishedAt,
      createdUser: author._id,
      comments,
      likes,
      bookmarksCount: Math.floor(Math.random() * 12),
      versions: [],
      rating: 1,
      createdAt: publishedAt,
      updatedAt: publishedAt,
      __v: 0,
    });
  });

  if (docs.length) {
    await posts.insertMany(docs);
  }
  console.log(`Inserted ${docs.length} posts (${existing.size} already existed).`);
  const total = await posts.countDocuments();
  console.log(`Total posts in collection: ${total}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
