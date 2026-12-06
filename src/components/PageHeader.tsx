import Reveal from "@/components/Reveal";

interface Props {
  /** Position in the main navigation, shown as "01 — Projects". */
  number?: number;
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children?: React.ReactNode;
}

export default function PageHeader({ number, eyebrow, title, intro, children }: Props) {
  return (
    <header className="page-x pb-10 pt-14 sm:pb-14 sm:pt-20">
      <Reveal>
        <p className="eyebrow flex items-center gap-3">
          {number !== undefined && (
            <>
              <span className="text-accent">{String(number).padStart(2, "0")}</span>
              <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
            </>
          )}
          {eyebrow}
        </p>
        <h2 className="page-title mt-4 max-w-[18ch]">{title}</h2>
        {intro && <p className="mt-5 max-w-2xl text-lg text-muted sm:text-xl sm:leading-relaxed">{intro}</p>}
        {children}
      </Reveal>
    </header>
  );
}
