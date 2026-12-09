import type { CSSProperties } from "react";

// Animated pixel-art sunset city drawn behind every page. Everything is
// generated from a fixed seed, so the server and the browser draw the same city.
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Skyline grid, in art pixels. One art pixel is --px CSS pixels wide.
const WIDTH = 800;
const HEIGHT = 130;
const STREET = 12;
const GROUND = HEIGHT - STREET;
const TWINKLE_GROUPS = 5;

type Layer = { buildings: string; steady: string; warm: string; twinkling: string[] };

function buildLayer(seed: number, minH: number, maxH: number, minW: number, maxW: number, lit: number): Layer {
  const random = seeded(seed);
  const between = (min: number, max: number) => Math.floor(min + random() * (max - min + 1));
  const layer: Layer = { buildings: "", steady: "", warm: "", twinkling: Array.from({ length: TWINKLE_GROUPS }, () => "") };

  let x = -between(0, 8);
  while (x < WIDTH) {
    const width = between(minW, maxW);
    const height = between(minH, maxH);
    const top = GROUND - height;
    layer.buildings += `M${x} ${top}h${width}v${height}h${-width}z`;

    // Roof details: a stepped top or an antenna on some buildings.
    const roof = random();
    if (roof < 0.3 && width > 12) {
      layer.buildings += `M${x + 3} ${top - 4}h${width - 6}v4h${-(width - 6)}z`;
    } else if (roof < 0.5) {
      const mast = between(4, 9);
      layer.buildings += `M${x + Math.floor(width / 2)} ${top - mast}h1v${mast}h-1z`;
    }

    for (let wy = top + 3; wy < GROUND - 4; wy += 5) {
      for (let wx = x + 2; wx <= x + width - 4; wx += 4) {
        if (random() > lit) continue;
        const square = `M${wx} ${wy}h2v2h-2z`;
        const kind = random();
        if (kind < 0.22) {
          const group = Math.floor(random() * TWINKLE_GROUPS);
          layer.twinkling[group] = (layer.twinkling[group] ?? "") + square;
        } else if (kind < 0.5) {
          layer.warm += square;
        } else {
          layer.steady += square;
        }
      }
    }
    x += width + (random() < 0.25 ? between(1, 3) : 0);
  }
  return layer;
}

const backLayer = buildLayer(11, 52, 104, 16, 30, 0.22);
const frontLayer = buildLayer(29, 20, 68, 12, 26, 0.34);

// A pixel circle: one row of pixels per art pixel of height.
const SUN_RADIUS = 28;
const sunRows = Array.from({ length: SUN_RADIUS * 2 }, (_, row) => {
  const y = row - SUN_RADIUS + 0.5;
  const half = Math.round(Math.sqrt(SUN_RADIUS * SUN_RADIUS - y * y));
  return { y: row, x: SUN_RADIUS - half, width: half * 2 };
});
const sunBands = ["fill-city-sun-1", "fill-city-sun-2", "fill-city-sun-3", "fill-city-sun-4"] as const;

const starRandom = seeded(7);
const stars = Array.from({ length: 30 }, () => ({
  left: `${(starRandom() * 100).toFixed(2)}%`,
  top: `${(starRandom() * 26).toFixed(2)}%`,
  size: starRandom() < 0.3 ? 2 : 1,
  duration: `${(6 + starRandom() * 8).toFixed(1)}s`,
  delay: `-${(starRandom() * 12).toFixed(1)}s`,
}));

const clouds = [
  { top: "13%", scale: 2, duration: "260s", delay: "-40s" },
  { top: "24%", scale: 3, duration: "340s", delay: "-190s" },
  { top: "36%", scale: 2, duration: "300s", delay: "-235s" },
  { top: "8%", scale: 1.5, duration: "380s", delay: "-120s" },
];

const twinkle = (duration: number, delay: number) =>
  ({ "--city-duration": `${duration}s`, animationDelay: `-${delay}s` }) as CSSProperties;

function Windows({ layer, offset }: { layer: Layer; offset: number }) {
  return (
    <>
      <path d={layer.steady} className="fill-city-window" />
      <path d={layer.warm} className="fill-city-window-warm" />
      {layer.twinkling.map((d, index) => (
        <path
          key={index}
          d={d}
          className="city-twinkle fill-city-window"
          style={twinkle(8 + ((index * 3 + offset) % 7), index * 2.3 + offset)}
        />
      ))}
    </>
  );
}

export function PixelCity() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-city-sky [--px:3px] sm:[--px:4px]"
    >
      {stars.map((star, index) => (
        <span
          key={index}
          className="city-twinkle absolute bg-city-star"
          style={{
            left: star.left,
            top: star.top,
            width: `calc(var(--px) * ${star.size})`,
            height: `calc(var(--px) * ${star.size})`,
            "--city-duration": star.duration,
            animationDelay: star.delay,
          } as CSSProperties}
        />
      ))}

      <svg
        viewBox={`0 0 ${SUN_RADIUS * 2} ${SUN_RADIUS * 2}`}
        shapeRendering="crispEdges"
        className="absolute left-[62%] -translate-x-1/2"
        style={{
          width: `calc(var(--px) * ${SUN_RADIUS * 2})`,
          height: `calc(var(--px) * ${SUN_RADIUS * 2})`,
          bottom: "calc(var(--px) * 58)",
        }}
      >
        {sunRows.map((row) => (
          <rect
            key={row.y}
            x={row.x}
            y={row.y}
            width={row.width}
            height={1}
            className={sunBands[Math.min(3, Math.floor(row.y / (SUN_RADIUS / 2)))]}
          />
        ))}
      </svg>

      {clouds.map((cloud, index) => (
        <svg
          key={index}
          viewBox="0 0 26 8"
          shapeRendering="crispEdges"
          className="city-cross absolute left-0 opacity-90"
          style={{
            top: cloud.top,
            width: `calc(var(--px) * ${26 * cloud.scale})`,
            height: `calc(var(--px) * ${8 * cloud.scale})`,
            "--city-duration": cloud.duration,
            animationDelay: cloud.delay,
          } as CSSProperties}
        >
          <path d="M8 0h7v2h-7zM4 2h15v2h-15zM17 1h5v2h-5zM1 4h24v2h-24z" className="fill-city-cloud" />
          <path d="M0 6h26v1h-26zM2 7h21v1h-21z" className="fill-city-cloud-shade" />
        </svg>
      ))}

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        shapeRendering="crispEdges"
        className="absolute bottom-0 left-1/2 max-w-none -translate-x-1/2"
        style={{ width: `calc(var(--px) * ${WIDTH})`, height: `calc(var(--px) * ${HEIGHT})` }}
      >
        <path d={backLayer.buildings} className="fill-city-back" />
        <Windows layer={backLayer} offset={1} />
        <path d={frontLayer.buildings} className="fill-city-front" />
        <Windows layer={frontLayer} offset={4} />
        <rect x={0} y={GROUND} width={WIDTH} height={STREET} className="fill-city-street" />
        <rect x={0} y={GROUND} width={WIDTH} height={1} className="fill-city-curb" />
        {Array.from({ length: WIDTH / 16 }, (_, index) => (
          <rect key={index} x={index * 16 + 4} y={GROUND + 6} width={6} height={1} className="fill-city-lane" />
        ))}
      </svg>

      <svg
        viewBox="0 0 16 7"
        shapeRendering="crispEdges"
        className="city-cross absolute left-0"
        style={{
          width: "calc(var(--px) * 16)",
          height: "calc(var(--px) * 7)",
          bottom: "calc(var(--px) * 2)",
          "--city-duration": "70s",
          animationDelay: "-25s",
        } as CSSProperties}
      >
        <path d="M5 0h6v2h-6zM1 2h14v3h-14z" className="fill-city-car" />
        <path d="M6 1h2v1h-2zM9 1h2v1h-2z" className="fill-city-car-glass" />
        <rect x={15} y={3} width={1} height={1} className="fill-city-window" />
        <rect x={0} y={3} width={1} height={1} className="fill-city-car-tail" />
        <path d="M3 4h3v3h-3zM10 4h3v3h-3z" className="fill-city-front" />
        <path d="M4 5h1v1h-1zM11 5h1v1h-1z" className="fill-city-lane" />
      </svg>
    </div>
  );
}
