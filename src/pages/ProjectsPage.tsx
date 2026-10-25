import { ArrowUpRight } from "lucide-react";
import Diagram from "@/components/Diagram";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import Shot from "@/components/Shot";
import TechIcon from "@/components/TechIcon";
import { moreProjects, projects, type Project } from "@/data/projects";
import { profile } from "@/data/profile";

export default function ProjectsPage({ onOpen }: { onOpen: (slug: string) => void }) {
  const work = projects.filter((project) => project.kind === "work");
  const personal = projects.filter((project) => project.kind === "personal");

  return (
    <>
      <PageHeader
        number={1}
        eyebrow="Projects"
        title="Systems in daily use, and what I build on my own time."
        intro="Open any project for the problem, my part, how it works and what it achieved."
      />

      <div className="page-x pb-20">
        <h2 className="flex items-baseline justify-between gap-4 border-b border-rule pb-3 text-sm font-medium">
          At {profile.companyShort}
          <span className="font-mono text-xs font-normal text-muted">internal · no public demos</span>
        </h2>
        <ul className="mt-6 grid gap-6 lg:grid-cols-2">
          {work.map((project, index) => (
            <Reveal as="li" key={project.slug} delay={index * 90} className="min-w-0">
              <ProjectCard project={project} onOpen={onOpen} index={projects.indexOf(project)} />
            </Reveal>
          ))}
        </ul>

        <h2 className="mt-16 flex items-baseline justify-between gap-4 border-b border-rule pb-3 text-sm font-medium">
          Personal projects
          <span className="font-mono text-xs font-normal text-muted">live demos where available</span>
        </h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {personal.map((project, index) => (
            <Reveal as="li" key={project.slug} delay={index * 90} className="min-w-0">
              <ProjectCard project={project} onOpen={onOpen} index={projects.indexOf(project)} />
            </Reveal>
          ))}
        </ul>

        {moreProjects.length > 0 && (
          <Reveal className="mt-16">
            <h2 className="border-b border-rule pb-3 text-sm font-medium">Smaller projects and experiments</h2>
            <ul className="divide-y divide-rule">
              {moreProjects.map((item) => (
                <li key={item.name} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr_auto] sm:items-baseline sm:gap-6">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-[0.95rem] text-muted">
                    {item.description} <span className="font-mono text-xs">· {item.stack}</span>
                  </p>
                  <p className="flex gap-4 text-sm">
                    {item.live && (
                      <a href={item.live} target="_blank" rel="noopener noreferrer" className="text-link inline-flex min-h-6 items-center gap-1 py-1">
                        Demo
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="sr-only">of {item.name} (opens in a new tab)</span>
                      </a>
                    )}
                    {item.source && (
                      <a href={item.source} target="_blank" rel="noopener noreferrer" className="text-link inline-flex min-h-6 items-center gap-1 py-1">
                        Code
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="sr-only">for {item.name} on GitHub (opens in a new tab)</span>
                      </a>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <p className="mt-12 text-[0.95rem] text-muted">
          Everything public is on{" "}
          <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="text-link text-ink">
            GitHub
          </a>
          .
        </p>
      </div>
    </>
  );
}

function ProjectCard({ project, onOpen, index }: { project: Project; onOpen: (slug: string) => void; index: number }) {
  const cover = project.shots?.[0];
  return (
    <article className="glass lift group relative flex h-full flex-col overflow-hidden">
      <div className="relative overflow-hidden border-b border-rule bg-paper/50" aria-hidden="true">
        <span className="absolute left-3 top-3 z-10 rounded-md border border-accent/40 bg-paper/80 px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-accent backdrop-blur-sm">
          {project.category}
        </span>
        <span className="text-outline pointer-events-none absolute bottom-1 right-3 font-serif text-6xl leading-none">
          {String(index + 1).padStart(2, "0")}
        </span>
        {project.diagram ? (
          <div className="pointer-events-none relative p-3 pt-10 sm:p-4 sm:pt-10">
            <Diagram kind={project.diagram} compact />
          </div>
        ) : cover ? (
          <Shot
            shot={cover}
            className="relative aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="font-mono text-xs text-muted">{project.context}</p>
        <h3 className="mt-2 text-xl font-semibold leading-snug tracking-tight">
          <button
            type="button"
            onClick={() => onOpen(project.slug)}
            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            aria-haspopup="dialog"
            data-project-trigger={project.slug}
          >
            {project.name}
          </button>
        </h3>
        <p className="mt-2 text-[0.97rem] leading-relaxed text-muted">{project.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
          {project.stack.slice(0, 5).map((tech) => (
            <li key={tech} className="chip gap-1.5">
              <TechIcon name={tech} className="h-3.5 w-3.5" />
              {tech}
            </li>
          ))}
        </ul>
        <p className="mt-auto pt-5 text-sm font-medium text-ink transition-colors group-hover:text-accent">
          {project.kind === "work" ? "Read case study" : "View details"} <span aria-hidden="true">→</span>
        </p>
      </div>
    </article>
  );
}
