const flow = [
  { label: "SAP", detail: "RFC · OData" },
  { label: "Snowflake", detail: "raw → cleaned → reporting" },
  { label: "BI reports", detail: "Sales · inventory · T&A · ARS" },
  { label: "Internal apps", detail: "Buying platform · supplier portal" },
];

/** "Where my work sits" — the path data takes through the systems I work on. */
export default function WorkFlow({ className }: { className?: string }) {
  return (
    <figure className={`glass p-5 sm:p-6 ${className ?? ""}`}>
      <figcaption className="eyebrow">Where my work sits</figcaption>
      <ol className="mt-5">
        {flow.map((step, index) => (
          <li key={step.label} className="relative pb-5 pl-7 last:pb-0">
            {index < flow.length - 1 && <span aria-hidden="true" className="absolute left-[5px] top-3 h-full w-px bg-rule" />}
            <span
              aria-hidden="true"
              className={`absolute left-0 top-[0.45rem] h-[11px] w-[11px] rounded-full border-2 ${
                index === 1 ? "border-accent bg-accent shadow-[0_0_12px_rgb(var(--accent)/0.8)]" : "border-ink/40 bg-surface"
              }`}
            />
            <span className="block font-medium leading-snug">{step.label}</span>
            <span className="block font-mono text-xs text-muted">{step.detail}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
