import { isDarkBrand, techMark, type TechMark } from "@/data/tech";
import { cn } from "@/lib/utils";

interface Props {
  /** A technology name as written in profile/projects data, or a resolved mark. */
  name?: string;
  mark?: TechMark;
  className?: string;
}

/** Brand logo (or a neutral line icon) for a technology. Decorative: the name is always shown as text next to it. */
export default function TechIcon({ name, mark, className }: Props) {
  const resolved = mark ?? (name ? techMark(name) : undefined);
  if (!resolved) return <span aria-hidden="true" className={cn("inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent", className)} />;

  if (resolved.kind === "generic") {
    const Icon = resolved.icon;
    return <Icon aria-hidden="true" className={cn("h-4 w-4 shrink-0 text-accent", className)} strokeWidth={2} />;
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={cn("h-4 w-4 shrink-0", isDarkBrand(resolved.hex) && "dark-brand", className)}
      style={{ color: `#${resolved.hex}` }}
      fill="currentColor"
    >
      <path d={resolved.path} />
    </svg>
  );
}
