type Area = "Data" | "Apps";

const flow: { label: string; detail: string; area: Area }[] = [
  { label: "SAP S/4HANA", detail: "RFC · OData · write-back", area: "Data" },
  { label: "Snowflake", detail: "raw → cleaned → reporting", area: "Data" },
  { label: "BI reports", detail: "Sales · inventory · T&A · ARS", area: "Data" },
  { label: "Internal apps", detail: "Buying platform · supplier portal", area: "Apps" },
  { label: "Cloud & mobile", detail: "Cloudflare R2 · Workers · Expo", area: "Apps" },
];

/** "What I lead" — every step data takes through the systems I run, from SAP to the apps people use. */
export default function WorkFlow({ className }: { className?: string }) {
  return (
    <figure className={`glass p-5 sm:p-6 ${className ?? ""}`}>
      <figcaption>
        <span className="eyebrow">What I lead</span>
        <span className="mt-2 block text-sm leading-relaxed text-muted">Data and development, end to end: from SAP to the apps people use.</span>
      </figcaption>
      <ol className="mt-5">
        {flow.map((step, index) => (
          <li key={step.label} className="relative pb-5 pl-7 last:pb-0">
            {index < flow.length - 1 && <span aria-hidden="true" className="absolute left-[5px] top-3 h-full w-px bg-accent/50" />}
            <span
              aria-hidden="true"
              className="absolute left-0 top-[0.45rem] h-[11px] w-[11px] rounded-full border-2 border-accent bg-accent shadow-[0_0_10px_rgb(var(--accent)/0.6)]"
            />
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-medium leading-snug">{step.label}</span>
              <span className="shrink-0 rounded-full border border-rule px-2 py-px font-mono text-[0.65rem] uppercase tracking-wider text-muted">
                {step.area}
              </span>
            </span>
            <span className="block font-mono text-xs text-muted">{step.detail}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
