import { ArrowRight, Download, Github, Linkedin, Mail } from "lucide-react";
import Link from "@/components/Link";
import ProjectMarquee from "@/components/ProjectMarquee";
import { getProject } from "@/data/projects";
import { profile } from "@/data/profile";
import { useMagnetic } from "@/lib/magnetic";

/**
 * Home is a single screen on laptops and desktops: the hero on the left, the orb with orbiting
 * tech logos behind it on the right, and a slim looping project strip along the bottom.
 * On phones the same content simply stacks and scrolls.
 */
export default function HomePage() {
  const primary = useMagnetic<HTMLAnchorElement>(0.25);
  const github = useMagnetic<HTMLAnchorElement>(0.4);
  const linkedin = useMagnetic<HTMLAnchorElement>(0.4);
  const mail = useMagnetic<HTMLAnchorElement>(0.4);
  const kliptos = getProject("kliptos");

  return (
    <div className="flex min-h-[calc(100svh-4rem-1px)] flex-col [@media(min-width:1024px)_and_(min-height:700px)]:h-[calc(100svh-4rem-1px)] [@media(min-width:1024px)_and_(min-height:700px)]:overflow-hidden">
      <section aria-labelledby="hero-title" className="page-x flex flex-1 flex-col justify-start pb-8 pt-4 sm:justify-center sm:py-8 [@media(max-height:820px)]:sm:py-6">
        {/* Phones: room for the orb and its orbiting logos above the text. */}
        <div aria-hidden="true" className="h-[76vw] sm:hidden" />
        <div className="max-w-[44rem]">
          {kliptos && (
            <Link
              to="/projects/kliptos"
              className="page-enter group inline-flex min-h-9 items-center gap-2.5 rounded-full border border-rule bg-surface/60 py-1 pl-1.5 pr-3.5 text-sm backdrop-blur-md transition-colors hover:border-accent/60"
            >
              <span className="relative flex h-6 items-center gap-1.5 rounded-full bg-accent-soft px-2 font-mono text-[0.68rem] uppercase tracking-wider text-accent">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                Now building
              </span>
              <span className="font-medium">{kliptos.name}</span>
              <ArrowRight className="h-3.5 w-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
            </Link>
          )}

          <p className="eyebrow page-enter mt-6 [@media(max-height:820px)]:mt-4" style={{ animationDelay: "60ms" }}>
            {profile.title} · {profile.companyShort} · Gurugram
          </p>
          <h1
            id="hero-title"
            className="page-enter mt-4 font-serif text-[clamp(2.6rem,min(7.6vw,7.6vh),5.25rem)] leading-[1.02] tracking-tight"
            style={{ animationDelay: "120ms" }}
          >
            I build data pipelines and the <em className="text-gradient pr-1">internal web apps</em> that run on them.
          </h1>
          <p
            className="page-enter mt-5 max-w-[36rem] text-lg text-muted sm:text-xl sm:leading-relaxed [@media(max-height:820px)]:text-lg"
            style={{ animationDelay: "180ms" }}
          >
            {profile.intro}
          </p>
          <div className="page-enter mt-8 flex flex-wrap items-center gap-3 [@media(max-height:820px)]:mt-6" style={{ animationDelay: "240ms" }}>
            <Link ref={primary} to="/projects" className="btn-primary">
              View my work
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href={profile.resume.href} download={profile.resume.fileName} className="btn-secondary">
              <Download className="h-4 w-4" aria-hidden="true" />
              Download resume
            </a>
            <ul className="ml-1 flex gap-2" aria-label="Profiles">
              <li>
                <a ref={github} href={profile.links.github} target="_blank" rel="noopener noreferrer" className="glass lift grid h-11 w-11 place-items-center !rounded-full" aria-label="GitHub (opens in a new tab)">
                  <Github className="h-[18px] w-[18px]" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a ref={linkedin} href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="glass lift grid h-11 w-11 place-items-center !rounded-full" aria-label="LinkedIn (opens in a new tab)">
                  <Linkedin className="h-[18px] w-[18px]" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a ref={mail} href={`mailto:${profile.email}`} className="glass lift grid h-11 w-11 place-items-center !rounded-full" aria-label={`Email ${profile.email}`}>
                  <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="showcase-title" className="pb-4">
        <div className="page-x mb-1 flex items-baseline justify-between gap-4">
          <h2 id="showcase-title" className="eyebrow">
            Selected work
          </h2>
          <Link to="/projects" className="text-link inline-block py-1 text-sm">
            All projects →
          </Link>
        </div>
        <ProjectMarquee compact />
      </section>
    </div>
  );
}
