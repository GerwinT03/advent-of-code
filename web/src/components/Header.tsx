import Link from "next/link";
import { Star, TreePine } from "lucide-react";
import { getYearConfig, getAvailableYears, defaultYear } from "@/lib/config";
import { cn } from "@/lib/utils";

interface HeaderProps {
  totalStars: number;
  year?: number;
}

export function Header({ totalStars, year = defaultYear }: HeaderProps) {
  const yearConfig = getYearConfig(year);
  const availableYears = getAvailableYears();
  const maxStars = yearConfig?.maxStars ?? 50;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-aoc-darker/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4">
        <Link href={`/${year}`} className="group flex items-center gap-3">
          <TreePine
            className="h-8 w-8 text-aoc-green drop-shadow-[0_0_6px_rgb(0_204_0/0.45)] transition-colors group-hover:text-aoc-gold"
            aria-hidden="true"
          />
          <div>
            <h1 className="text-xl font-bold text-white">
              Advent of Code <span className="text-aoc-green">{year}</span>
            </h1>
            <p className="text-xs text-muted group-hover:text-ink">My Solutions</p>
          </div>
        </Link>
        <div className="flex items-center gap-4">
          {availableYears.length > 1 && (
            <nav aria-label="Years" className="flex rounded-lg border border-line bg-surface/60 p-0.5">
              {availableYears.map((y) => (
                <Link
                  key={y}
                  href={`/${y}`}
                  aria-current={y === year ? "page" : undefined}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-sm transition-colors",
                    y === year ? "bg-aoc-green/15 text-aoc-green" : "text-muted hover:text-white"
                  )}
                >
                  {y}
                </Link>
              ))}
            </nav>
          )}
          <p
            className="flex items-center gap-2 rounded-full border border-aoc-gold/25 bg-aoc-gold/[0.06] px-3 py-1.5"
            aria-label={`${totalStars} of ${maxStars} stars`}
          >
            <Star className="glow-star h-4 w-4 fill-aoc-gold text-aoc-gold" aria-hidden="true" />
            <span className="text-sm font-medium text-aoc-gold">{totalStars}</span>
            <span className="text-xs text-muted">/ {maxStars}</span>
          </p>
        </div>
      </div>
    </header>
  );
}
