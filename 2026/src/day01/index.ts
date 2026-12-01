import { readLines } from "../utils/input.js";
import { runDay } from "../utils/runner.js";

export const input = readLines(1);

export function part1(lines: string[]): number {
  const counts: number[] = [];

  for (const line of lines) {
    const value = parseInt(line.slice(1));
    counts[value] = (counts[value] ?? 0) + 1;
  }

  let id1 = 0, id2 = 0, id3 = 0; // best, 2nd, 3rd
  let c1 = -1, c2 = -1, c3 = -1;

  for (let id = 0; id < counts.length; id++) {
    const c = counts[id];
    if (c > c1) {
      id3 = id2; c3 = c2;
      id2 = id1; c2 = c1;
      id1 = id; c1 = c;
    } else if (c > c2) {
      id3 = id2; c3 = c2;
      id2 = id; c2 = c;
    } else if (c > c3) {
      id3 = id; c3 = c;
    }
  }

  return id1 * id2 * id3;
}

export function part2(lines: string[]): number {
  const counts: number[] = [];

  for (const line of lines) {
    const value = parseInt(line.slice(1));
    counts[value] = (counts[value] ?? 0) + 1;
  }

  let id1 = 0, id2 = 0, id3 = 0; // least common, 2nd, 3rd
  let c1 = Infinity, c2 = Infinity, c3 = Infinity;

  for (let id = 0; id < counts.length; id++) {
    const c = counts[id];
    if (c <= c1) {
      id3 = id2; c3 = c2;
      id2 = id1; c2 = c1;
      id1 = id; c1 = c;
    } else if (c <= c2) {
      id3 = id2; c3 = c2;
      id2 = id; c2 = c;
    } else if (c <= c3) {
      id3 = id; c3 = c;
    }
  }

  return id1 * id2 * id3;
}

export const solution = runDay({ day: 1, input, part1, part2 });
