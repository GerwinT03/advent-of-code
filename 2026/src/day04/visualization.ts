import { mkdirSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { readLines } from "../utils/input.js";

interface GridFrame {
  grid: string[];
  action: string;
  position?: [number, number];
  marker: string;
}

const __dirname = dirname(fileURLToPath(import.meta.url));

const FIRST_LINE_ROW = 2;
const EMPTY_SLOT = "_";
const CONFLICT = "X";
const PAD = " ";
const MIN_GRID_COLS = 24;

const COLOR_HUES = { r: 0, o: 28, y: 50, g: 135, b: 215, v: 275 };

const PALETTE = {
  "?": { bg: "#111827", fg: "#4b5563" },
  [EMPTY_SLOT]: { bg: "#1f2937", fg: "#6b7280" },
  [CONFLICT]: { bg: "#dc2626", fg: "#ffffff" },
  [PAD]: { bg: "transparent", fg: "transparent" },
  ...Object.fromEntries(
    Object.entries(COLOR_HUES).flatMap(([c, hue]) => [
      [c, { bg: `hsl(${hue} 30% 16%)`, fg: `hsl(${hue} 45% 62%)` }],
      [c.toUpperCase(), { bg: `hsl(${hue} 70% 42%)`, fg: `hsl(${hue} 90% 95%)` }],
    ])
  ),
};

function render(line: string, pattern: string[], checked: number, conflictAt = -1): string[] {
  const p = pattern.length;
  const cells = [...line].map((c, i) => (i === conflictAt ? CONFLICT : i < checked ? c.toUpperCase() : c));
  const rows = [pattern.join("").toUpperCase(), ""];
  for (let start = 0; start < cells.length; start += p) {
    rows.push(cells.slice(start, start + p).join(""));
  }
  return rows;
}

function lineFrames(line: string, label: string): GridFrame[] {
  const frames: GridFrame[] = [];
  for (let p = 1; ; p++) {
    const pattern = Array<string>(p).fill(EMPTY_SLOT);
    const at = `${label}, p = ${p}`;
    frames.push({ grid: render(line, pattern, 0), action: `${at}: wrap at width ${p}`, marker: String(p) });

    let conflict = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      const slot = i % p;
      const position: [number, number] = [FIRST_LINE_ROW + Math.floor(i / p), slot];
      let action: string;
      if (c === "?") action = `skip '?' at index ${i}`;
      else if (pattern[slot] === c) action = `'${c}' at index ${i} matches slot ${slot}`;
      else if (pattern[slot] === EMPTY_SLOT) {
        pattern[slot] = c;
        action = `'${c}' at index ${i} fills slot ${slot}`;
      } else {
        conflict = true;
        frames.push({
          grid: render(line, pattern, i, i),
          action: `${at}: '${c}' at index ${i} clashes with '${pattern[slot]}' in slot ${slot}`,
          position,
          marker: CONFLICT,
        });
        break;
      }
      frames.push({ grid: render(line, pattern, i + 1), action: `${at}: ${action}`, position, marker: c.toUpperCase() });
    }

    if (!conflict) {
      frames.push({
        grid: render(line, pattern, line.length),
        action: `${at}: no column has two colors, so the answer is ${p}`,
        marker: String(p),
      });
      const shortest = pattern.join("");
      frames.push({
        grid: [shortest.toUpperCase()],
        action: `${label}: shortest pattern is ${shortest}${shortest.includes(EMPTY_SLOT) ? ", where _ can be any color" : ""}`,
        marker: String(p),
      });
      return frames;
    }
  }
}

export function generateVisualization(options?: { useExample?: boolean; filename?: string }) {
  const filename = options?.useExample ? "example.txt" : options?.filename ?? "input.txt";
  const frames = readLines(4, filename).flatMap((line, n) => lineFrames(line, `Line ${n + 1} "${line}"`));
  const width = Math.max(MIN_GRID_COLS, ...frames.flatMap((f) => f.grid.map((row) => row.length)));
  for (const frame of frames) frame.grid = frame.grid.map((row) => row.padEnd(width, PAD));

  const data = {
    format: "grid-frames",
    rows: Math.max(...frames.map((f) => f.grid.length)),
    cols: width,
    frames,
    palette: PALETTE,
  };
  const visualsDir = join(__dirname, "visuals");
  mkdirSync(visualsDir, { recursive: true });
  const outFile = join(visualsDir, "fold.json");
  writeFileSync(outFile, JSON.stringify(data));
  return { outFile, frames: frames.length };
}
