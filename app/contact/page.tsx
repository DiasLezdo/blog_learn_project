import type { Metadata } from "next";
import { Clock, Mail, MessageSquareHeart } from "lucide-react";
import { getCurrentUser } from "@/libs/auth";
import { ContactForm } from "../components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send feedback, report a problem, or just say hello.",
};

export default async function ContactPage() {
  const user = await getCurrentUser().catch(() => null);

  return (
    <div className="container-page py-12 animate-in lg:py-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.25em] text-accent">Contact</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight">We&apos;d love to hear from you.</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-fg-muted">
            Found a bug, have a feature idea, or want to tell us about a story that landed well? Send it through and a
            real person will read it.
          </p>
          <ul className="mt-8 space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <MessageSquareHeart className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="font-medium text-fg">Feedback and ideas</p>
                <p className="text-fg-muted">Everything you send is stored and reviewed by the team.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Clock className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="font-medium text-fg">Response time</p>
                <p className="text-fg-muted">Usually within a few days. Faster for anything broken.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Mail className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="font-medium text-fg">Account trouble</p>
                <p className="text-fg-muted">Include the email you signed up with so we can look it up.</p>
              </div>
            </li>
          </ul>
        </div>
        <div className="surface-card p-6 sm:p-8">
          <ContactForm defaultEmail={user?.email ?? ""} />
        </div>
      </div>
    </div>
  );
}
