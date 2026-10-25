import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Info, X } from "lucide-react";
import Diagram from "@/components/Diagram";
import Shot from "@/components/Shot";
import TechIcon from "@/components/TechIcon";
import { projects, type Project } from "@/data/projects";

interface Props {
  project: Project | undefined;
  onClose: () => void;
  onNavigate: (slug: string) => void;
}

export default function ProjectDialog({ project, onClose, onNavigate }: Props) {
  // Keep the last project around so content doesn't blank out while the dialog closes.
  const [lastShown, setLastShown] = useState(project);
  const shown = project ?? lastShown;
  const scrollRef = useRef<HTMLDivElement>(null);
  // Radix only restores focus to its own <Dialog.Trigger>; cards open the dialog via the URL instead.
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (project) setLastShown(project);
  }, [project]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [project?.slug]);

  const index = shown ? projects.findIndex((item) => item.slug === shown.slug) : -1;
  const prev = index > 0 ? projects[index - 1] : undefined;
  const next = index >= 0 && index < projects.length - 1 ? projects[index + 1] : undefined;

  return (
    <Dialog.Root open={Boolean(project)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[rgb(10_10_12/0.55)] backdrop-blur-[2px]" />
        <Dialog.Content
          className="dialog-panel fixed inset-x-0 bottom-0 top-0 z-50 flex flex-col bg-paper shadow-2xl outline-none sm:inset-x-auto sm:left-1/2 sm:top-[4vh] sm:bottom-auto sm:max-h-[92vh] sm:w-[min(52rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:rounded-2xl sm:border sm:border-rule"
          aria-describedby="project-summary"
          onOpenAutoFocus={() => {
            const active = document.activeElement;
            returnFocus.current = active instanceof HTMLElement && active !== document.body ? active : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const fallback = shown ? document.querySelector<HTMLElement>(`[data-project-trigger="${shown.slug}"]`) : null;
            const target = returnFocus.current?.isConnected ? returnFocus.current : fallback;
            target?.focus();
            returnFocus.current = null;
          }}
        >
          {shown && (
            <>
              <header className="flex items-start justify-between gap-4 border-b border-rule px-5 py-4 sm:px-8">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted">
                    <span className="text-accent">{shown.category}</span> · {shown.context}
                  </p>
                  <Dialog.Title className="mt-1 font-serif text-[1.9rem] leading-tight tracking-tight sm:text-4xl">{shown.name}</Dialog.Title>
                </div>
                <Dialog.Close
                  className="-mr-2 mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
                  aria-label="Close project details"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </Dialog.Close>
              </header>

              <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-6 sm:px-8">
                <p id="project-summary" className="text-lg leading-relaxed sm:text-xl">
                  {shown.summary}
                </p>

                <Actions project={shown} />

                <div className="mt-8">
                  {shown.diagram ? (
                    <Diagram kind={shown.diagram} />
                  ) : (
                    shown.shots?.map((shot, i) => (
                      <figure key={shot.src} className="mb-6 last:mb-0">
                        <div className="overflow-hidden rounded-xl border border-rule">
                          <Shot shot={shot} className="h-auto w-full" sizes="(min-width: 640px) 768px, 100vw" eager={i === 0} />
                        </div>
                        {shot.caption && <figcaption className="mt-2 font-mono text-xs text-muted">{shot.caption}</figcaption>}
                      </figure>
                    ))
                  )}
                </div>

                {shown.note && (
                  <p className="mt-6 flex gap-2.5 rounded-xl border border-rule bg-surface p-4 text-[0.95rem] text-muted">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{shown.note}</span>
                  </p>
                )}

                <div className="mt-10 space-y-8">
                  <Block title="The problem">
                    <p>{shown.problem}</p>
                  </Block>
                  <Block title="My part">
                    <p>{shown.role}</p>
                  </Block>
                  <Block title="What it does">
                    <List items={shown.capabilities} />
                  </Block>
                  <Block title="Technical notes">
                    <List items={shown.technical} />
                  </Block>
                  {shown.outcomes.length > 0 && (
                    <Block title="Results">
                      <List items={shown.outcomes} accent />
                    </Block>
                  )}
                  <Block title="Stack">
                    <ul className="flex flex-wrap gap-1.5">
                      {shown.stack.map((tech) => (
                        <li key={tech} className="chip gap-1.5">
                          <TechIcon name={tech} className="h-3.5 w-3.5" />
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </Block>
                </div>
              </div>

              <footer className="flex items-center justify-between gap-3 border-t border-rule px-5 py-3 sm:px-8">
                {prev ? (
                  <button type="button" onClick={() => onNavigate(prev.slug)} className="btn -ml-3 min-w-0 px-3 text-sm text-muted hover:text-ink">
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      <span className="sr-only">Previous project: </span>
                      {prev.name}
                    </span>
                  </button>
                ) : (
                  <span />
                )}
                {next && (
                  <button type="button" onClick={() => onNavigate(next.slug)} className="btn -mr-3 min-w-0 px-3 text-sm text-muted hover:text-ink">
                    <span className="truncate">
                      <span className="sr-only">Next project: </span>
                      {next.name}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </footer>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Actions({ project }: { project: Project }) {
  const { live, source, sourceLabel } = project.links ?? {};
  if (!live && !source) return null;
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {live && (
        <a href={live} target="_blank" rel="noopener noreferrer" className="btn-primary">
          Live demo
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
      {source && (
        <a href={source} target="_blank" rel="noopener noreferrer" className="btn-secondary">
          <Github className="h-4 w-4" aria-hidden="true" />
          {sourceLabel ?? "Source code"}
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-2 sm:grid-cols-[10rem_1fr] sm:gap-8">
      <h3 className="eyebrow pt-1">{title}</h3>
      <div className="text-[1rem] leading-relaxed">{children}</div>
    </section>
  );
}

function List({ items, accent = false }: { items: string[]; accent?: boolean }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="relative pl-5">
          <span aria-hidden="true" className={`absolute left-0 top-[0.7em] h-px w-2.5 ${accent ? "bg-accent" : "bg-ink/40"}`} />
          {item}
        </li>
      ))}
    </ul>
  );
}
