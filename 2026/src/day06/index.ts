import { readLines, useExample } from "../utils/input.js";
import { runDay } from "../utils/runner.js";

export const input = readLines(6);

type Point = [number, number];
type Links = Map<number, Set<number>>;
type Transform = (p: Point) => Point;

const anchors: Record<number, Point> = useExample
  ? { 1: [11, 20], 2: [10, 22], 3: [12, 20] }
  : { 1: [47, 30], 2: [29, 59], 3: [56, 35] };
const target = useExample ? 7 : 2026;

const orientations: Transform[] = [
  ([x, y]) => [x, y],
  ([x, y]) => [-y, x],
  ([x, y]) => [-x, -y],
  ([x, y]) => [y, -x],
  ([x, y]) => [-x, y],
  ([x, y]) => [y, x],
  ([x, y]) => [x, -y],
  ([x, y]) => [-y, -x],
];

export function part1(lines: string[]): number {
  const { grid } = layout(parseLinks(lines));
  return grid[(grid.length - 1) / 2][(grid[0].length - 1) / 2];
}

export function part2(lines: string[]): string {
  const { positions } = layout(parseLinks(lines));
  const [[first, [tx, ty]], ...rest] = Object.entries(anchors).map(([id, at]) => [positions.get(Number(id))!, at]);
  for (const o of orientations) {
    const [ox, oy] = o(first);
    const place = (p: Point): Point => {
      const [x, y] = o(p);
      return [x + tx - ox, y + ty - oy];
    };
    if (rest.every(([p, at]) => place(p).join() === at.join())) return place(positions.get(target)!).join();
  }
  return "";
}

function parseLinks(lines: string[]): Links {
  const links: Links = new Map();
  const add = (a: number, b: number) => {
    if (!links.has(a)) links.set(a, new Set());
    links.get(a)!.add(b);
  };
  for (const line of lines) {
    const [source, rest] = line.split("-");
    for (const other of rest.split(",")) {
      add(Number(source), Number(other));
      add(Number(other), Number(source));
    }
  }
  return links;
}

function distances(links: Links, start: number): Map<number, number> {
  const dist = new Map([[start, 0]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    for (const next of links.get(queue[i])!) {
      if (dist.has(next)) continue;
      dist.set(next, dist.get(queue[i])! + 1);
      queue.push(next);
    }
  }
  return dist;
}

function layout(links: Links) {
  const corners = [...links.keys()].filter((id) => links.get(id)!.size === 2);
  const fromA = distances(links, corners[0]);
  const b = corners.slice(1).reduce((best, c) => (fromA.get(c)! < fromA.get(best)! ? c : best));
  const fromB = distances(links, b);
  const width = fromA.get(b)! + 1;
  const grid: number[][] = Array.from({ length: links.size / width }, () => []);
  const positions = new Map<number, Point>();
  for (const [id, da] of fromA) {
    const x = (da - fromB.get(id)! + width - 1) / 2;
    const y = da - x;
    grid[y][x] = id;
    positions.set(id, [x, y]);
  }
  return { grid, positions };
}

export const solution = runDay({ day: 6, input, part1, part2 });
