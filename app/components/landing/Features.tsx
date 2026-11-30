import Image from "next/image";
import { BarChart3, BookOpenText, PenTool, Sparkles } from "lucide-react";

const features = [
  {
    icon: PenTool,
    title: "An editor that gets out of the way",
    body: "Slash commands, a floating toolbar, code blocks with highlighting, tables, callouts and embeds. Autosave keeps every word safe.",
  },
  {
    icon: BookOpenText,
    title: "Reading that feels like a book",
    body: "Measured line lengths, serif type, a progress bar and a table of contents. Readers can pick their own font size and theme.",
  },
  {
    icon: BarChart3,
    title: "Know how your work lands",
    body: "Views, reads, likes and comments in one dashboard, per story and over time. Moderate comments without leaving the page.",
  },
  {
    icon: Sparkles,
    title: "Found by the right people",
    body: "Tags, categories and a trending feed surface good writing. Followers get your new stories first.",
  },
];

export function Features() {
  return (
    <section aria-labelledby="features-heading" className="container-page py-20 sm:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="order-2 lg:order-1">
          <Image
            src="/landing/creative-writing-storytelling-education-concept-learning-subject-book-review-summary.png"
            alt="Illustration of a writer at a desk surrounded by books and ideas"
            width={640}
            height={520}
            sizes="(max-width: 1024px) 90vw, 40vw"
            className="mx-auto w-full max-w-md rounded-2xl lg:max-w-none"
          />
        </div>
        <div className="order-1 lg:order-2">
          <p className="text-sm font-medium uppercase tracking-wider text-accent">Why Belogoo</p>
          <h2 id="features-heading" className="mt-2 text-3xl font-semibold sm:text-4xl">
            Built for writers. Loved by readers.
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2">
            {features.map((f) => (
              <li key={f.title} className="surface-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <f.icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-sans text-base font-semibold tracking-normal">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{f.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default Features;
