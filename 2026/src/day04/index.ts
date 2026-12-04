import { readLines } from "../utils/input.js";
import { runDay } from "../utils/runner.js";

export const input = readLines(4);

const colors = ['r', 'g', 'b', 'y', 'o', 'v'];

export function part1(lines: string[]): number {
  let sum = 0;
  for (const line of lines) {
    sum += shortestPattern(line).length;
  }
  return sum;
}

export function part2(lines: string[]): number {
  let bigLine = lines.join("");
  return shortestPattern(bigLine).length;
}

function shortestPattern(line: string): string {
  for (let p = 1; p <= line.length; p++) {
    const pattern = Array<string>(p).fill("?");
    let ok = true;
    for (let i = 0; i < line.length && ok; i++) {
      const c = line[i];
      if (c === "?") continue;
      const slot = i % p;
      if (pattern[slot] === "?") pattern[slot] = c;
      else if (pattern[slot] !== c) ok = false;
    }
    if (ok) return pattern.map((c) => (c === "?" ? colors[0] : c)).join("");
  }
  return line;
}

export const solution = runDay({ day: 4, input, part1, part2 });
