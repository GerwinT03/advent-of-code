"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { cn, DAY_MS, formatCountdown, padDay, unlockTime } from "@/lib/utils";
import { defaultYear } from "@/lib/config";
import { useNow } from "@/lib/useNow";

interface DayCardProps {
  day: number;
  year?: number;
  title: string;
  completed: boolean;
  stars: number;
}

const DOOR = "group @container relative block aspect-[5/4] overflow-hidden rounded-xl p-3 sm:aspect-[3/2] sm:p-4";

const NUMERAL =
  "pointer-events-none absolute -right-[0.03em] -bottom-[0.14em] select-none text-[54cqi] font-black leading-none tracking-[-0.04em]";

export function DayCard({ day, year = defaultYear, title, completed, stars }: DayCardProps) {
  const dayStr = padDay(day);
  const now = useNow();
  const unlock = unlockTime(year, day);
  const isToday = now !== null && now >= unlock && now < unlock + DAY_MS;
  const isNext = now !== null && now < unlock && (day === 1 || now >= unlockTime(year, day - 1));

  if (!completed) {
    return (
      <div
        data-today={isToday || undefined}
        data-next={isNext || undefined}
        className={cn(
          DOOR,
          "border border-dashed border-line-strong/70 bg-aoc-darker",
          "data-next:border-solid data-next:border-line-strong",
          "data-today:border-solid data-today:border-aoc-gold/70"
        )}
      >
        {isToday && <p className="relative z-10 text-sm font-medium text-aoc-gold">Today</p>}
        {isNext && now !== null && (
          <p className="relative z-10">
            <span className="block text-xs text-muted">Unlocks in</span>
            <time
              dateTime={new Date(unlock).toISOString()}
              className="text-lg font-bold text-white tabular-nums sm:text-xl"
            >
              {formatCountdown(unlock - now)}
            </time>
          </p>
        )}
        <span
          aria-hidden="true"
          className={cn(
            NUMERAL,
            "text-transparent [-webkit-text-stroke:1.5px_var(--color-line-strong)]",
            "group-data-next:[-webkit-text-stroke-color:var(--color-muted)]",
            "group-data-today:[-webkit-text-stroke-color:var(--color-aoc-gold)]"
          )}
        >
          {dayStr}
        </span>
        <span className="sr-only">Day {day}, not solved yet</span>
      </div>
    );
  }

  return (
    <Link
      href={`/${year}/day/${day}`}
      data-today={isToday || undefined}
      aria-label={`Day ${day}: ${title}, ${stars} of 2 stars`}
      className={cn(
        DOOR,
        "border border-aoc-green/35 bg-aoc-darker",
        "bg-[linear-gradient(160deg,rgb(0_204_0/0.2)_0%,rgb(0_204_0/0.07)_55%,rgb(0_204_0/0.02)_100%)]",
        "transition-[border-color,box-shadow] duration-200",
        "hover:border-aoc-gold/60 hover:shadow-[0_10px_30px_-10px_rgb(255_255_102/0.25)]",
        "data-today:border-aoc-gold data-today:shadow-[0_0_0_4px_rgb(255_255_102/0.08)]"
      )}
    >
      <h3 className="relative z-10 text-sm leading-snug font-medium text-white group-data-today:text-aoc-gold sm:text-[15px]">
        {title}
      </h3>
      <span className="relative z-10 mt-1.5 flex gap-0.5" aria-hidden="true">
        {[1, 2].map((n) => (
          <Star
            key={n}
            className={cn(
              "h-3.5 w-3.5 sm:h-4 sm:w-4",
              n <= stars ? "glow-star fill-aoc-gold text-aoc-gold" : "text-aoc-green/40"
            )}
          />
        ))}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          NUMERAL,
          "glow-green text-aoc-green opacity-90",
          "transition-[color,transform] duration-300 ease-out group-hover:-translate-x-1 group-hover:text-aoc-gold",
          "motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
        )}
      >
        {dayStr}
      </span>
    </Link>
  );
}
