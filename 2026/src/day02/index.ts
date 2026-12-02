import { readInput } from "../utils/input.js";
import { runDay } from "../utils/runner.js";

export const input = readInput(2);

const pattern = "roygbv";

export function part1(program: string): number {
  let total = 0;
  let current = 0;

  for (const instruction of program) {
    const next = pattern.indexOf(instruction);
    total += distance(current, next);
    current = next;
  }

  return total;
}

export function part2(program: string): number {
  const counts = countLetters(program);
  let total = 0;
  let current = 0;

  for (let step = 0; step < pattern.length; step++) {
    const letter = (pattern.length - step) % pattern.length;
    if (counts[letter] === 0) continue;
    total += distance(current, letter) + pattern.length * (counts[letter] - 1);
    current = letter;
  }

  return total;
}

function distance(from: number, to: number): number {
  return ((to - from + pattern.length - 1) % pattern.length) + 1;
}

function countLetters(program: string): number[] {
  const counts = new Array<number>(pattern.length).fill(0);
  for (const instruction of program) counts[pattern.indexOf(instruction)]++;
  return counts;
}

export const solution = runDay({ day: 2, input, part1, part2 });
