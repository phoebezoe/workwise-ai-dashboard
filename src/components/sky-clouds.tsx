import type { CSSProperties } from "react";

// Decorative clouds that drift slowly behind the page content. They stay still
// for visitors who prefer reduced motion.
const clouds = [
  { top: "9%", left: "6%", width: 260, opacity: 0.85, duration: "70s", delay: "-12s" },
  { top: "22%", left: "58%", width: 340, opacity: 0.7, duration: "95s", delay: "-40s" },
  { top: "47%", left: "24%", width: 220, opacity: 0.6, duration: "80s", delay: "-55s" },
  { top: "64%", left: "72%", width: 280, opacity: 0.65, duration: "110s", delay: "-20s" },
  { top: "82%", left: "10%", width: 320, opacity: 0.55, duration: "100s", delay: "-70s" },
];

export function SkyClouds() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {clouds.map((cloud, index) => (
        <svg
          key={index}
          viewBox="0 0 200 90"
          className="cloud-drift absolute text-surface blur-[2px]"
          style={
            {
              top: cloud.top,
              left: cloud.left,
              width: cloud.width,
              opacity: cloud.opacity,
              "--cloud-duration": cloud.duration,
              animationDelay: cloud.delay,
            } as CSSProperties
          }
        >
          <g fill="currentColor">
            <ellipse cx="62" cy="58" rx="46" ry="26" />
            <ellipse cx="104" cy="42" rx="44" ry="34" />
            <ellipse cx="146" cy="58" rx="40" ry="24" />
            <rect x="34" y="52" width="136" height="32" rx="16" />
          </g>
        </svg>
      ))}
    </div>
  );
}
