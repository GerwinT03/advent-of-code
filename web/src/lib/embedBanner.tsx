import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "./site";

export const BANNER_SIZE = { width: 1200, height: 400 };

const C = {
  bg: "#0f0f23",
  bgMid: "#15152d",
  bgEnd: "#1b1b3a",
  dot: "#26264a",
  outline: "#3a3a6a",
  numeral: "#16162f",
  faint: "#5c5c80",
  muted: "#9a9ab8",
  green: "#00cc00",
  gold: "#ffff66",
};

// Satori can't tile radial-gradients, so the dot grid is plain SVG circles.
const DOT_GAP = 38;
const DOTS: [number, number][] = [];
for (let y = DOT_GAP / 2; y < BANNER_SIZE.height; y += DOT_GAP) {
  for (let x = DOT_GAP / 2; x < BANNER_SIZE.width; x += DOT_GAP) DOTS.push([x, y]);
}

const fontDir = path.join(process.cwd(), "node_modules/@fontsource/source-code-pro/files");
let fonts: { name: string; data: Buffer; weight: 400 | 700; style: "normal" }[] | null = null;
function loadFonts() {
  fonts ??= ([400, 700] as const).map((weight) => ({
    name: "Source Code Pro",
    data: fs.readFileSync(path.join(fontDir, `source-code-pro-latin-${weight}-normal.woff`)),
    weight,
    style: "normal" as const,
  }));
  return fonts;
}

function StarIcon({ lit, size = 44 }: { lit: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path
        d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.8l-6.3 3.4 1.3-7.1-5.2-4.9 7.1-.9z"
        fill={lit ? C.gold : C.outline}
      />
    </svg>
  );
}

export function renderBanner(opts: {
  numeral: string;
  eyebrow?: string;
  title: string;
  stars: { kind: "pair"; lit: number } | { kind: "count"; value: number; max: number };
}) {
  const titleSize = opts.title.length > 24 ? 52 : 68;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundImage: `linear-gradient(135deg, ${C.bg} 0%, ${C.bgMid} 60%, ${C.bgEnd} 100%)`,
          fontFamily: "Source Code Pro",
          color: "#cccccc",
          overflow: "hidden",
        }}
      >
        {/* dot grid */}
        <svg
          width={BANNER_SIZE.width}
          height={BANNER_SIZE.height}
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          {DOTS.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={2.5} fill={C.dot} />
          ))}
        </svg>
        {/* outlined numeral */}
        <div
          style={{
            position: "absolute",
            right: -20,
            bottom: -120,
            display: "flex",
            fontSize: 420,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: -20,
            color: C.numeral,
            WebkitTextStroke: `4px ${C.outline}`,
          }}
        >
          {opts.numeral}
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "44px 52px",
          }}
        >
          <div style={{ display: "flex", fontSize: 28, letterSpacing: 5, textTransform: "uppercase" }}>
            <span style={{ color: C.faint, marginRight: 16 }}>&gt;</span>
            <span style={{ color: C.green }}>{SITE_NAME}</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            {opts.eyebrow && (
              <div style={{ display: "flex", fontSize: 28, color: C.muted, marginBottom: 6 }}>{opts.eyebrow}</div>
            )}
            <div
              style={{
                display: "flex",
                fontSize: titleSize,
                fontWeight: 700,
                color: "#ffffff",
                lineHeight: 1.1,
                maxWidth: 900,
              }}
            >
              {opts.title}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 18 }}>
              {opts.stars.kind === "pair" ? (
                <>
                  <StarIcon lit={opts.stars.lit >= 1} />
                  <StarIcon lit={opts.stars.lit >= 2} />
                </>
              ) : (
                <>
                  <StarIcon lit />
                  <span style={{ fontSize: 40, fontWeight: 700, color: C.gold, marginLeft: 8 }}>
                    {opts.stars.value}
                  </span>
                  <span style={{ fontSize: 40, color: C.outline, marginLeft: 16 }}>/ {opts.stars.max}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...BANNER_SIZE,
      fonts: loadFonts(),
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
    },
  );
}
