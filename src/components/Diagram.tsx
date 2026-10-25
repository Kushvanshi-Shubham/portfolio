import { ArrowDown, ArrowRight } from "lucide-react";
import type { DiagramKind } from "@/data/projects";
import { cn } from "@/lib/utils";

/**
 * Simplified illustrations for internal systems that can't be shown with screenshots.
 * They are plain HTML so they stay sharp, theme-aware and readable by screen readers.
 */
export default function Diagram({ kind, compact = false, dense = false }: { kind: DiagramKind; compact?: boolean; dense?: boolean }) {
  if (compact) return <Flow steps={flows[kind]} dense={dense} />;
  return kind === "pipeline" ? <Pipeline /> : <Srm />;
}

const flows: Record<DiagramKind, { label: string; detail: string }[]> = {
  pipeline: [
    { label: "SAP", detail: "RFC · OData" },
    { label: "Snowflake", detail: "3 layers" },
    { label: "SQL Server", detail: "BCP load" },
    { label: "ARS reports", detail: "stock · ageing" },
  ],
  srm: [
    { label: "PO", detail: "from SAP" },
    { label: "Production", detail: "vendor" },
    { label: "QC", detail: "inspection" },
    { label: "Shipment", detail: "tracked" },
  ],
};

/** Compact, single-row version used as a card cover. */
function Flow({ steps, dense }: { steps: { label: string; detail: string }[]; dense: boolean }) {
  return (
    <ol
      className={cn(
        "grid h-28 w-full grid-cols-2 content-center gap-2 px-1",
        !dense && "sm:flex sm:h-32 sm:items-center sm:justify-between sm:gap-1",
      )}
    >
      {steps.map((step, index) => (
        <li key={step.label} className="flex min-w-0 flex-1 items-center gap-1">
          <div
            className={cn(
              "min-w-0 flex-1 rounded-lg border px-2 py-2 text-center",
              index === 1 ? "border-accent/60 bg-accent-soft" : "border-rule bg-surface",
            )}
          >
            <p className="truncate text-[0.82rem] font-medium leading-tight">{step.label}</p>
            <p className="truncate font-mono text-[0.62rem] text-muted">{step.detail}</p>
          </div>
          {index < steps.length - 1 && (
            <ArrowRight className={cn("hidden h-3.5 w-3.5 shrink-0 text-muted", !dense && "sm:block")} aria-hidden="true" />
          )}
        </li>
      ))}
    </ol>
  );
}

function Node({ title, detail, strong, className }: { title: string; detail?: string; strong?: boolean; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-lg border px-3 py-2",
        strong ? "border-accent/60 bg-accent-soft" : "border-rule bg-surface",
        className,
      )}
    >
      <p className="text-sm font-medium leading-tight">{title}</p>
      {detail && <p className="mt-0.5 font-mono text-[0.68rem] leading-snug text-muted">{detail}</p>}
    </div>
  );
}

function Arrow() {
  return (
    <span aria-hidden="true" className="flex items-center justify-center text-muted">
      <ArrowRight className="hidden h-4 w-4 sm:block" />
      <ArrowDown className="h-4 w-4 sm:hidden" />
    </span>
  );
}

function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className="h-full rounded-xl border border-rule bg-paper p-4" aria-label={label}>
      {children}
      <figcaption className="mt-4 font-mono text-[0.68rem] text-muted">Simplified illustration · not a screenshot</figcaption>
    </figure>
  );
}

function Pipeline() {
  return (
    <Frame label="Data flow from SAP through Snowflake layers to SQL Server and reports">
      <div className="grid items-center gap-2 sm:grid-cols-[1fr_auto_2.2fr_auto_1.3fr]">
        <Node title="SAP" detail="RFC · OData" />
        <Arrow />
        <div className="rounded-lg border border-dashed border-rule p-2">
          <p className="mb-1.5 font-mono text-[0.68rem] text-muted">Snowflake</p>
          <div className="grid grid-cols-3 gap-1.5">
            <Node title="Raw" />
            <Node title="Cleaned" />
            <Node title="Reporting" strong />
          </div>
          <p className="mt-1.5 font-mono text-[0.68rem] text-muted">✓ source + row-count checks</p>
        </div>
        <Arrow />
        <div className="grid gap-1.5">
          <Node title="SQL Server" detail="CSV + BCP bulk load" />
          <Node title="ARS reports" detail="stock · ageing" />
        </div>
      </div>
    </Frame>
  );
}

function Srm() {
  const stages = ["Purchase order", "Production", "Quality check", "Shipment"];
  return (
    <Frame label="Purchase order lifecycle in the supplier portal, synced with SAP">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stages.map((stage, index) => (
          <li key={stage}>
            <Node title={stage} detail={`step ${index + 1}`} strong={index === 2} />
          </li>
        ))}
      </ol>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <Node title="Roles" detail="vendor · buyer · QC · admin" />
        <Node title="SAP sync" detail="POs · GRs · vendors · stock" />
        <Node title="Reminders" detail="WhatsApp · email · SMS" />
      </div>
    </Frame>
  );
}
