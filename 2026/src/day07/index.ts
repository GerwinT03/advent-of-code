import { readLines } from "../utils/input.js";
import { runDay } from "../utils/runner.js";

export const input = readLines(7);

type Vec = [number, number];

export function part1(lines: string[]): string {
  const rules = new Map(lines.map((line) => [line.slice(0, line.indexOf(" ")), line.split(" ")]));
  const vec = (s: string) => s.split(",").map(Number) as Vec;
  const locate = (name: string): Vec => {
    const w = rules.get(name)!;
    if (w[2] === "at") return vec(w[3]);
    if (w[2] === "between") {
      const [a, b] = [locate(w[3]), locate(w[5])];
      return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    }
    const [from, d] = [locate(w[4]), vec(w[2])];
    return [from[0] + d[0], from[1] + d[1]];
  };
  return locate("SHOVEL").join();
}

export function part2(lines: string[]): string {
  const equations = lines.map((line) => {
    const w = line.split(" ");
    const vec = (s: string) => s.split(",").map(Number);
    if (w[2] === "at") return { terms: [[w[0], 1]], value: vec(w[3]) };
    if (w[2] === "between") return { terms: [[w[0], 2], [w[3], -1], [w[5], -1]], value: [0, 0] };
    return { terms: [[w[0], 1], [w[4], -1]], value: vec(w[2]) };
  }) as { terms: [string, number][]; value: number[] }[];
  const col = new Map([...new Set(equations.flatMap((e) => e.terms.map(([name]) => name)))].map((name, i) => [name, i]));
  const n = col.size;
  const rows = equations.map(({ terms, value }) => {
    const row = Array<number>(n).fill(0).concat(value);
    for (const [name, coef] of terms) row[col.get(name)!] += coef;
    return row;
  });

  let answer: number[] | undefined;
  for (let c = 0, r = 0; c < n && r < rows.length; c++) {
    let p = r;
    for (let i = r + 1; i < rows.length; i++) if (Math.abs(rows[i][c]) > Math.abs(rows[p][c])) p = i;
    if (Math.abs(rows[p][c]) < 1e-9) continue;
    [rows[r], rows[p]] = [rows[p], rows[r]];
    const pivot = rows[r][c];
    for (let j = c; j <= n + 1; j++) rows[r][j] /= pivot;
    for (const row of rows) {
      const f = row[c];
      if (row === rows[r] || Math.abs(f) < 1e-12) continue;
      for (let j = c; j <= n + 1; j++) row[j] -= f * rows[r][j];
    }
    if (c === col.get("X")) answer = rows[r];
    r++;
  }
  return answer?.slice(n).map((v) => Number(v.toFixed(6))).join() ?? "";
}

export const solution = runDay({ day: 7, input, part1, part2 });
