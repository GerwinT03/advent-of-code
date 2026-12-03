import { readGrid } from "../utils/input.js";
import { runDay } from "../utils/runner.js";

export const input = readGrid(3);

export function part1(grid: string[][]): number {
  const rows = grid.map((row) => {
    const columns: number[] = [];
    for (let column = 0; column < row.length; column++) {
      if (row[column] === "#") columns.push(column);
    }
    return { columns, trees: new Set(columns) };
  });

  let count = 0;

  for (let top = 0; top < rows.length; top++) {
    for (let bottom = top + 1; bottom < rows.length; bottom++) {
      const side = bottom - top;
      const topRow = rows[top];
      const bottomRow = rows[bottom];
      const columns = topRow.columns;

      for (const column of columns) {
        if (
          topRow.trees.has(column) &&
          topRow.trees.has(column + side) &&
          bottomRow.trees.has(column) &&
          bottomRow.trees.has(column + side)
        ) {
          count++;
        }
      }
    }
  }

  return count;
}

export function part2(grid: string[][]): number {
  const points: Array<[number, number]> = [];

  for (let row = 0; row < grid.length; row++) {
    for (let column = 0; column < grid[row].length; column++) {
      if (grid[row][column] === "#") points.push([row, column]);
    }
  }

  let count = 0;

  for (let i = 0; i < points.length; i++) {
    const [row1, column1] = points[i];

    for (let j = i + 1; j < points.length; j++) {
      const [row2, column2] = points[j];
      const rowDelta = row2 - row1;
      const columnDelta = column2 - column1;

      if (
        isTree(grid, row1 - columnDelta, column1 + rowDelta) &&
        isTree(grid, row2 - columnDelta, column2 + rowDelta)
      ) {
        count++;
      }

      if (
        isTree(grid, row1 + columnDelta, column1 - rowDelta) &&
        isTree(grid, row2 + columnDelta, column2 - rowDelta)
      ) {
        count++;
      }
    }
  }

  return count / 4;
}

function isTree(grid: string[][], row: number, column: number): boolean {
  return grid[row]?.[column] === "#";
}

export const solution = runDay({ day: 3, input, part1, part2 });
