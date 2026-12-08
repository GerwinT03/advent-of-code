import { readLines } from "../utils/input.js";
import { runDay } from "../utils/runner.js";

export const input = readLines(8);

export function part1(lines: string[]): string {
  return password(lines);
}

export function part2(lines: string[]): string {
  return password(lines, 100000000000000);
}

function seedIndex(L: number, p: number): number {
  while (p >= L) {
    let n = Math.floor((1 + Math.sqrt(1 + 8 * (p - L))) / 2);
    while (L + (n * (n - 1)) / 2 > p) n--;
    while (L + (n * (n + 1)) / 2 <= p) n++;
    p = 2 * n - 2 - (p - L - (n * (n - 1)) / 2);
  }
  return p;
}

function password(lines: string[], offset = 0): string {
  const [seed, start, length] = lines.map((line) => line.slice(line.indexOf(":") + 2));
  const from = Number(start) - 1 + offset;
  return Array.from({ length: Number(length) }, (_, i) => seed[seedIndex(seed.length, from + i)]).join("");
}

export const solution = runDay({ day: 8, input, part1, part2 });
