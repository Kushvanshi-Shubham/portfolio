import { Award, Database, LayoutTemplate, Rocket, Server, Workflow, type LucideIcon } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import TechIcon from "@/components/TechIcon";
import { certifications, skills } from "@/data/profile";
import { useEffects } from "@/lib/performance";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  "Data engineering": Database,
  Integration: Workflow,
  Backend: Server,
  Frontend: LayoutTemplate,
  "Delivery & tooling": Rocket,
};

const all = skills.flatMap((group) => group.items.filter((item) => item.length < 22));
const rows = [all.filter((_, i) => i % 2 === 0), all.filter((_, i) => i % 2 === 1)];

export default function SkillsPage() {
  return (
    <>
      <PageHeader
        number={3}
        eyebrow="Skills"
        title="What I work with"
        intro="Grouped by the job they do in my work — from pulling data out of SAP to shipping the app people use."
      />

      <TechStrip />

      <div className="page-x pb-20 pt-12">
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {skills.map((group, index) => {
            const Icon = icons[group.area] ?? Server;
            return (
              <Reveal as="li" key={group.area} delay={index * 90} className="glass lift group p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-soft text-accent shadow-[0_0_20px_-6px_rgb(var(--accent)/0.6)]">
                    <Icon className="icon-float h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-xl font-semibold tracking-tight">{group.area}</h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">{group.blurb}</p>
                <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${group.area} skills`}>
                  {group.items.map((item, i) => (
                    <li
                      key={item}
                      className="skill-chip flex items-center gap-2 rounded-lg border border-rule bg-paper/60 px-2.5 py-1 text-[0.9rem] transition-colors hover:border-accent/60"
                      style={{ "--i": i } as React.CSSProperties}
                    >
                      <TechIcon name={item} />
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}

          <Reveal as="li" delay={skills.length * 90} className="glass lift group p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-soft text-accent shadow-[0_0_20px_-6px_rgb(var(--accent)/0.6)]">
                <Award className="icon-float h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-xl font-semibold tracking-tight">Certifications</h2>
            </div>
            <ul className="mt-5 space-y-2.5">
              {certifications.map((item) => (
                <li key={item} className="rounded-lg border border-rule bg-paper/60 px-3 py-2 text-[0.95rem]">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </ul>
      </div>
    </>
  );
}

/** Two rows of tools sliding in opposite directions. */
function TechStrip() {
  const { lite } = useEffects();
  return (
    <div aria-hidden="true" className="space-y-3 border-y border-rule bg-surface/40 py-5 backdrop-blur-sm">
      {rows.map((row, index) => (
        <div key={index} className={cn("marquee marquee-mask", lite ? "overflow-x-auto" : "overflow-hidden")}>
          <ul
            className="marquee-track flex w-max gap-3"
            style={{ "--marquee-duration": `${row.length * 3.2}s`, "--marquee-direction": index ? "reverse" : "normal" } as React.CSSProperties}
          >
            {[...row, ...row].map((item, i) => (
              <li key={`${item}-${i}`} className="flex items-center gap-2 rounded-full border border-rule bg-paper/70 px-4 py-1.5 font-mono text-sm text-muted">
                <TechIcon name={item} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
