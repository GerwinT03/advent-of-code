import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { YearConfig } from "./config";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(ms: number): string {
  if (ms < 0.001) return `${(ms * 1_000_000).toFixed(0)}ns`;
  if (ms < 1) return `${(ms * 1000).toFixed(1)}µs`;
  if (ms < 1000) return `${ms.toFixed(2)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function padDay(day: number): string {
  return day.toString().padStart(2, "0");
}

export const DAY_MS = 24 * 60 * 60 * 1000;

// Puzzles unlock at midnight US Eastern (UTC-5).
export function unlockTime(year: number, day: number): number {
  return Date.UTC(year, 11, day, 5);
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(total / 86400);
  const clock = [Math.floor((total % 86400) / 3600), Math.floor((total % 3600) / 60), total % 60]
    .map((n) => n.toString().padStart(2, "0"))
    .join(":");
  return days > 0 ? `${days}d ${clock}` : clock;
}

export function languageLabel(language: YearConfig["language"]): string {
  return language === "csharp" ? "C#" : "TypeScript";
}

export function solutionFilename(yearConfig: YearConfig, day: number): string {
  const dayStr = padDay(day);
  return yearConfig.filePattern === "csharp"
    ? `AoC${yearConfig.year}.Day${dayStr}/Program.cs`
    : `src/day${dayStr}/index.ts`;
}
