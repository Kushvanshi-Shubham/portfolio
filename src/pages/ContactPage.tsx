import { useState } from "react";
import { ArrowUpRight, Check, Copy, Download, Github, Linkedin } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { profile } from "@/data/profile";

export default function ContactPage() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the address is visible and selectable anyway.
    }
  };

  return (
    <>
      <PageHeader
        number={6}
        eyebrow="Contact"
        title="Let's talk about data or the apps around it."
        intro="Email is the best way to reach me. You can also use the form, or find me on LinkedIn."
      />

      <div className="page-x grid gap-10 pb-20 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-16">
        <Reveal>
          <p className="eyebrow">Email</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
            <a href={`mailto:${profile.email}`} className="text-link break-all font-serif text-[1.65rem] leading-tight sm:text-4xl">
              {profile.email}
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rule bg-surface/60 px-3 text-sm text-muted backdrop-blur-sm transition-colors hover:border-ink/40 hover:text-ink"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <span role="status" className="sr-only">
              {copied ? "Email address copied to clipboard" : ""}
            </span>
          </div>

          <ul className="mt-10 grid max-w-xl gap-4 sm:grid-cols-3">
            <li>
              <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="glass lift flex items-center gap-2 p-4">
                <Linkedin className="h-4 w-4" aria-hidden="true" />
                LinkedIn
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="glass lift flex items-center gap-2 p-4">
                <Github className="h-4 w-4" aria-hidden="true" />
                GitHub
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={profile.resume.href} download={profile.resume.fileName} className="glass lift flex items-center gap-2 p-4">
                <Download className="h-4 w-4" aria-hidden="true" />
                Resume
                <span className="ml-auto font-mono text-[0.7rem] text-muted">PDF</span>
              </a>
            </li>
          </ul>
        </Reveal>

        <Reveal delay={120} className="glass p-5 sm:p-7">
          <h2 className="text-lg font-semibold">Send a message</h2>
          <p className="mt-1 text-sm text-muted">It goes straight to my inbox.</p>
          <ContactForm />
        </Reveal>
      </div>
    </>
  );
}
