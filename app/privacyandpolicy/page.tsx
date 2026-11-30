import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Belogoo collects, uses and protects your information.",
};

const sections = [
  {
    id: "information-we-collect",
    title: "Information we collect",
    body: [
      "Account details you give us when you sign up: your name, email address and password (stored as a hash, never in plain text).",
      "Profile information you choose to add, such as a photo, bio, profession, username and links to your social profiles.",
      "Content you create, including stories, drafts, comments, likes, bookmarks and your reading history, so we can show them back to you.",
      "Basic technical data needed to run the service, such as your session cookie and the time your account was created.",
    ],
  },
  {
    id: "how-we-use-your-information",
    title: "How we use your information",
    body: [
      "To run your account and publish your stories under your name.",
      "To send transactional email, such as one-time verification and password reset codes.",
      "To show you notifications about activity on your stories and the writers you follow, according to your preferences.",
      "To keep the service safe, for example by preventing abuse and investigating problems.",
    ],
  },
  {
    id: "third-party-services",
    title: "Third-party services",
    body: [
      "Images you upload (covers, in-story images and profile photos) are stored by Cloudinary.",
      "Our database is hosted on MongoDB Atlas.",
      "Transactional email is delivered through an SMTP provider.",
      "Embedded media (for example YouTube videos) is served by the respective platform and subject to its own policy.",
    ],
  },
  {
    id: "data-security",
    title: "Data security",
    body: [
      "Passwords are hashed with bcrypt. Sessions use signed, HTTP-only cookies that expire after one day.",
      "Only you and administrators can see your drafts and private stories.",
      "No method of transmission or storage is perfectly secure; we work to protect your data but cannot guarantee absolute security.",
    ],
  },
  {
    id: "your-rights-and-choices",
    title: "Your rights and choices",
    body: [
      "You can edit your profile, username and notification preferences at any time from Settings.",
      "You can delete any story, comment or bookmark you created.",
      "To delete your account entirely, contact us and we will remove your account and associated content.",
    ],
  },
  {
    id: "childrens-privacy",
    title: "Children's privacy",
    body: ["Belogoo is not directed at children under 13 and we do not knowingly collect personal information from them."],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: ["We may update this policy from time to time. Material changes will be announced on the site. Continued use after a change means you accept the updated policy."],
  },
];

export default function PrivacyPage() {
  return (
    <div className="container-page py-12 animate-in lg:py-16">
      <div className="grid gap-10 lg:grid-cols-[14rem_1fr] lg:gap-16">
        <nav aria-label="On this page" className="hidden lg:block lg:self-start lg:sticky lg:top-24">
          <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-fg-subtle">On this page</p>
          <ol className="space-y-2 text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="link-muted">
                  {s.title}
                </a>
              </li>
            ))}
            <li>
              <a href="#contact" className="link-muted">
                Contact us
              </a>
            </li>
          </ol>
        </nav>

        <article className="prose prose-article max-w-prose">
          <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-accent">Legal</p>
          <h1 className="mt-2">Privacy policy</h1>
          <p className="lead">
            This policy explains what information Belogoo collects, why we collect it and how you can control it. Last
            updated November 2026.
          </p>
          {sections.map((s) => (
            <section key={s.id} id={s.id}>
              <h2>{s.title}</h2>
              <ul>
                {s.body.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          ))}
          <section id="contact">
            <h2>Contact us</h2>
            <p>
              Questions about this policy or your data? Use the{" "}
              <Link href="/contact">contact page</Link> and include the email you signed up with.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
