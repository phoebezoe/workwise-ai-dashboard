import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

// Cloud outline in a 1x1 box, so it stretches to any panel size.
const CLOUD =
  "M0.08 0.95 A0.05 0.24 0 0 1 0.05 0.5 A0.11 0.2 0 0 1 0.22 0.24 A0.14 0.17 0 0 1 0.48 0.1 A0.15 0.15 0 0 1 0.76 0.16 A0.11 0.19 0 0 1 0.95 0.46 A0.05 0.25 0 0 1 0.92 0.95 A0.2 0.06 0 0 1 0.64 0.95 A0.2 0.06 0 0 1 0.36 0.95 A0.2 0.06 0 0 1 0.08 0.95 Z";

/** A frosted-glass panel shaped like a soft cloud, with the same violet outline as the cards. */
export function CloudPanel({ children, className }: { children: ReactNode; className?: string }) {
  const clipId = `cloud-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <section className={cn("relative isolate", className)}>
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={CLOUD} />
          </clipPath>
        </defs>
      </svg>
      <div aria-hidden="true" className="glass-fill absolute inset-0 -z-10" style={{ clipPath: `url(#${clipId})` }} />
      <svg
        aria-hidden="true"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        className="absolute inset-0 -z-10 size-full overflow-visible"
      >
        <path d={CLOUD} fill="none" strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="stroke-glass-border" />
      </svg>
      {children}
    </section>
  );
}
