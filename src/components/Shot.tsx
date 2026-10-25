import { useState } from "react";
import { ImageOff } from "lucide-react";
import type { Shot as ShotData } from "@/data/projects";
import { cn } from "@/lib/utils";

interface Props {
  shot: ShotData;
  className?: string;
  sizes?: string;
  eager?: boolean;
}

/** Screenshot with fixed aspect ratio (no layout shift), lazy loading and a fallback if it fails. */
export default function Shot({ shot, className, sizes, eager = false }: Props) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-2 bg-paper text-muted", className)} role="img" aria-label={shot.alt}>
        <ImageOff className="h-5 w-5" aria-hidden="true" />
        <span className="font-mono text-xs">Screenshot unavailable</span>
      </div>
    );
  }

  const small = shot.src.replace(/\.webp$/, "-640.webp");
  return (
    <img
      src={shot.src}
      srcSet={`${small} 640w, ${shot.src} ${shot.width}w`}
      sizes={sizes ?? "100vw"}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("block bg-paper object-cover object-top", className)}
    />
  );
}
