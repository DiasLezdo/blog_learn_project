import Link from "next/link";
import { Wordmark } from "./Wordmark";
import { ThemeSegmented } from "../theme/ThemeToggle";

const columns = [
  {
    title: "Read",
    links: [
      { href: "/home", label: "Home" },
      { href: "/search", label: "Explore" },
      { href: "/search?sort=trending", label: "Trending" },
    ],
  },
  {
    title: "Write",
    links: [
      { href: "/post", label: "New story" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/mypost", label: "My posts" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacyandpolicy", label: "Privacy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-edge bg-surface/60">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Wordmark />
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">
              A calm place to write and read. Stories on technology, sport, and everything worth a second thought.
            </p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-fg-subtle">{col.title}</h2>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link-muted text-sm">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col-reverse items-start justify-between gap-4 border-t border-edge pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-fg-subtle">© {new Date().getFullYear()} Belogoo. Made for people who like to read.</p>
          <ThemeSegmented />
        </div>
      </div>
    </footer>
  );
}

export default Footer;
