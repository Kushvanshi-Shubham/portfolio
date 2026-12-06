import { useId, useState } from "react";
import { ArrowUp, ChevronDown, Download } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import WorkFlow from "@/components/WorkFlow";
import CountUp from "@/components/CountUp";
import { experience, highlights, profile } from "@/data/profile";
import { cn } from "@/lib/utils";

export default function ExperiencePage() {
  return (
    <>
      <PageHeader
        number={2}
        eyebrow="Experience"
        title="Where I've worked"
        intro="Data engineering and full-stack development for retail and supply-chain teams."
      >
        <a href={profile.resume.href} download={profile.resume.fileName} className="btn-secondary mt-7">
          <Download className="h-4 w-4" aria-hidden="true" />
          Full resume (PDF)
        </a>
      </PageHeader>

      <section aria-labelledby="numbers-title" className="page-x pb-12">
        <h2 id="numbers-title" className="sr-only">
          Selected numbers
        </h2>
        <dl className="grid gap-5 sm:grid-cols-3">
          {highlights.map((item, index) => (
            <Reveal key={item.unit} delay={index * 90} className="glass lift p-5 sm:p-6">
              <dt className="sr-only">{`${item.value} ${item.unit}`}</dt>
              <dd>
                <p className="flex items-baseline gap-2">
                  <CountUp value={item.value} className="font-serif text-5xl leading-none tracking-tight" />
                  <span aria-hidden="true" className="font-mono text-xs uppercase tracking-wider text-muted">
                    {item.unit}
                  </span>
                </p>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{item.label}</p>
              </dd>
            </Reveal>
          ))}
        </dl>
      </section>

      <div className="page-x grid gap-10 pb-20 lg:grid-cols-[1fr_19rem] lg:gap-14">
        <ol className="relative space-y-10 border-l border-rule pl-6 sm:pl-10">
          {experience.map((job) => (
            <li key={job.company} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[31px] top-7 h-3.5 w-3.5 rounded-full border-2 border-accent bg-paper shadow-[0_0_14px_rgb(var(--accent)/0.7)] sm:-left-[47px]"
              />
              <Reveal as="article" className="glass p-5 sm:p-8">
                <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight">{job.company}</h2>
                    {job.positions.length > 1 && (
                      <p className="mt-1 text-[0.95rem] text-muted">{job.positions.length} roles</p>
                    )}
                  </div>
                  <p className="shrink-0 font-mono text-sm text-muted sm:text-right">
                    {job.period}
                    <span className="block">{job.place}</span>
                  </p>
                </header>
                <p className="mt-4 max-w-2xl">{job.summary}</p>

                {/* Roles at this company, newest first. */}
                <ol className="mt-8">
                  {job.positions.map((position, index) => (
                    <li key={position.title} className="relative pl-8 pb-10 last:pb-0">
                      {index < job.positions.length - 1 && (
                        <span aria-hidden="true" className="absolute bottom-0 left-[7px] top-6 w-0.5 bg-gradient-to-b from-accent/70 to-rule" />
                      )}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute left-0 top-1.5 h-4 w-4 rounded-full border-2",
                          position.current ? "border-accent bg-accent shadow-[0_0_14px_rgb(var(--accent)/0.8)]" : "border-ink/40 bg-surface",
                        )}
                      />
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="text-xl font-semibold tracking-tight">{position.title}</h3>
                        {position.current && (
                          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[0.68rem] uppercase tracking-wider text-accent">
                            Current
                          </span>
                        )}
                        {job.positions.length > 1 && <span className="font-mono text-xs text-muted">{position.period}</span>}
                      </div>
                      {position.summary && <p className="mt-2 max-w-2xl text-[0.98rem] text-muted">{position.summary}</p>}

                      {position.groups.length > 0 && (
                        <div className="mt-6 space-y-7">
                          {position.groups.map((group, groupIndex) => (
                            <Reveal key={group.heading} delay={groupIndex * 80} className="border-l-2 border-accent/40 pl-5">
                              <GroupPoints heading={group.heading} points={group.points} />
                            </Reveal>
                          ))}
                        </div>
                      )}

                      {index < job.positions.length - 1 && (
                        <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-rule bg-paper/60 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-muted">
                          <ArrowUp className="h-3 w-3 text-accent" aria-hidden="true" />
                          Earlier in the role
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </Reveal>
            </li>
          ))}
        </ol>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Reveal delay={120}>
            <WorkFlow />
          </Reveal>
        </aside>
      </div>
    </>
  );
}

/** On phones only the first points show, with a button for the rest; larger screens show everything. */
const PHONE_PREVIEW = 2;

function GroupPoints({ heading, points }: { heading: string; points: string[] }) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const hidden = points.length - PHONE_PREVIEW;
  return (
    <>
      <h4 className="font-medium">{heading}</h4>
      <ul id={listId} className="mt-3 space-y-2.5 text-[0.98rem] leading-relaxed text-muted">
        {points.map((point, index) => (
          <li key={point} className={cn(!open && index >= PHONE_PREVIEW && "max-sm:hidden")}>
            {point}
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((value) => !value)}
          className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rule bg-surface/60 px-3 text-sm text-muted transition-colors hover:border-accent/60 hover:text-ink sm:hidden"
        >
          {open ? "Show fewer" : `Show ${hidden} more`}
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
      )}
    </>
  );
}
