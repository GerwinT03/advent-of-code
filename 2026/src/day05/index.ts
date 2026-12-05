import { readInput } from "../utils/input.js";
import { runDay } from "../utils/runner.js";

export const input = readInput(5);

export function part1(line: string): number {
  const ops = line.split(" ").map(compile);
  const answers = new Set<number>();
  let values = [0];
  for (let step = 0; step < 3; step++) {
    values = values.flatMap((v) => ops.map((op) => op(v)));
    for (const v of values) if (Number.isFinite(v)) answers.add(v);
  }
  return Array.from(answers).reduce((a, b) => a + b, 0);
}

export function part2(line: string): number {
  const ops = line.split(" ").map(compile);
  const seen : number[] = [];
  const stack = [0];
  let sum = 0;
  while (stack.length) {
    const v = stack.pop()!;
    for (const op of ops) {
      const n = op(v);
      if (n >= 0 && n < 10_000 && !seen[n]) {
        seen[n] = 1;
        sum += n;
        stack.push(n);
      }
    }
  }
  return sum;
}

function compile(instruction: string): (value: number) => number {
  for (const [pattern, apply] of rules) {
    const match = instruction.match(pattern);
    if (match) return (value) => apply(value, match);
  }
  return (value) => value;
}

type Rule = [RegExp, (value: number, match: RegExpMatchArray) => number];

const rules: Rule[] = [
  [/^\[(\d+)\]$/, (v, [, n]) => v * 10 ** n.length + Number(n)],
  [/^\[\*(\d+)\]$/, (v, [, n]) => v * Number(n)],
  [/^\[\/(\d+)\]$/, (v, [, n]) => Math.floor(v / Number(n))],
  [/^\[(\d+)->(\d+)\]$/, (v, [, from, to]) => Number(v.toString().replaceAll(from, to))],
  [/^\[oct\]$/, (v) => Number(v.toString(8))],
  [/^\[bksp\]$/, (v) => Math.floor(v / 10)],
];

export const solution = runDay({ day: 5, input, part1, part2 });
