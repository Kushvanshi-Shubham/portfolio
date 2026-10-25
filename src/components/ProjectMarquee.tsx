import { ArrowUpRight } from "lucide-react";
import Diagram from "@/components/Diagram";
import Link from "@/components/Link";
import Shot from "@/components/Shot";
import TechIcon from "@/components/TechIcon";
import { projects, type Project } from "@/data/projects";
import { useEffects } from "@/lib/performance";
import { cn } from "@/lib/utils";

/**
 * Endless, auto-scrolling row of project cards. Pauses on hover and keyboard focus.
 * In lite mode or with reduced motion it becomes a normal swipeable row.
 * "compact" is the slim strip used along the bottom of the home screen.
 */
export default function ProjectMarquee({ compact = false }: { compact?: boolean }) {
  const { lite } = useEffects();
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const animate = !lite && !reduced;
  const Card = compact ? CompactCard : FullCard;

  return (
    <div className={cn("marquee marquee-mask relative", animate ? "overflow-hidden" : "overflow-x-auto pb-2")}>
      <ul
        className={cn("flex w-max", compact ? "gap-3 py-2" : "gap-5 py-4", animate && "marquee-track")}
        style={{ "--marquee-duration": `${projects.length * (compact ? 7 : 9)}s` } as React.CSSProperties}
      >
        {projects.map((project, index) => (
          <Card key={project.slug} project={project} index={index} />
        ))}
        {animate && projects.map((project, index) => <Card key={`${project.slug}-copy`} project={project} index={index} copy />)}
      </ul>
    </div>
  );
}

interface CardProps {
  project: Project;
  index: number;
  copy?: boolean;
}

function Cover({ project, sizes, compact = false }: { project: Project; sizes: string; compact?: boolean }) {
  const cover = project.shots?.[0];
  if (project.thumb && compact) {
    // Too small for a diagram: show a few logos instead.
    return (
      <div className="flex h-full items-center justify-center gap-1.5 bg-gradient-to-br from-accent-soft/80 to-transparent">
        {project.thumb.items.map((name, i) => (
          <span key={name} className="flex items-center gap-1.5">
            {i > 0 && project.thumb?.flow && <span className="text-[0.7rem] text-muted">→</span>}
            <span className="grid h-7 w-7 place-items-center rounded-full border border-rule bg-surface" title={name}>
              <TechIcon name={name} className="h-4 w-4" />
            </span>
          </span>
        ))}
      </div>
    );
  }
  if (project.diagram) {
    return (
      <div className="flex h-full items-center px-2">
        <Diagram kind={project.diagram} compact dense />
      </div>
    );
  }
  return cover ? <Shot shot={cover} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.05]" sizes={sizes} /> : null;
}

function FullCard({ project, copy = false }: CardProps) {
  return (
    <li aria-hidden={copy || undefined} className="w-[17.5rem] shrink-0 sm:w-[20rem]">
      <Link to={`/projects/${project.slug}`} tabIndex={copy ? -1 : undefined} className="glass lift group flex h-full flex-col overflow-hidden">
        <div className="relative aspect-[16/10] overflow-hidden border-b border-rule bg-paper/60">
          <Cover project={project} sizes="320px" />
        </div>
        <div className="flex flex-1 flex-col p-4">
          <p className="font-mono text-[0.7rem] text-muted">{project.context}</p>
          <p className="mt-1 flex items-center justify-between gap-2 font-semibold tracking-tight">
            {project.name}
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
          </p>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{project.summary}</p>
        </div>
      </Link>
    </li>
  );
}

function CompactCard({ project, index, copy = false }: CardProps) {
  return (
    <li aria-hidden={copy || undefined} className="w-[17rem] shrink-0 sm:w-[19rem]">
      <Link to={`/projects/${project.slug}`} tabIndex={copy ? -1 : undefined} className="glass lift group flex h-full items-center gap-3 overflow-hidden p-2 pr-4">
        <div className="relative h-16 w-[6.5rem] shrink-0 overflow-hidden rounded-xl border border-rule bg-paper/60">
          <Cover project={project} sizes="120px" compact />
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-mono text-[0.68rem] text-muted">
            <span className="text-accent">{String(index + 1).padStart(2, "0")}</span>
            <span className="truncate">{project.context}</span>
          </p>
          <p className="mt-0.5 flex items-center justify-between gap-2 font-semibold leading-snug tracking-tight">
            <span className="truncate">{project.name}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
          </p>
        </div>
      </Link>
    </li>
  );
}
