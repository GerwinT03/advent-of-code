import { Zap } from "lucide-react";
import type { PerformanceData, PerformanceStats } from "@/lib/solutions";
import { cn, formatTime } from "@/lib/utils";

function speedClass(ms: number): string {
  if (ms < 1) return "text-aoc-green";
  if (ms < 100) return "text-aoc-gold";
  if (ms < 1000) return "text-speed-ok";
  return "text-speed-slow";
}

function RangeBar({ stats, scaleMax }: { stats: PerformanceStats; scaleMax: number }) {
  const pct = (v: number) => `${(v / scaleMax) * 100}%`;
  return (
    <div
      className="relative h-1.5 w-full rounded-full bg-line"
      role="img"
      aria-label={`Range ${formatTime(stats.min)} to ${formatTime(stats.max)}, median ${formatTime(stats.median)}`}
    >
      <div
        className="absolute inset-y-0 rounded-full bg-aoc-violet/60"
        style={{ left: pct(stats.min), width: `max(3px, ${pct(stats.max - stats.min)})` }}
      />
      <div className="absolute -inset-y-1 w-0.5 rounded-full bg-white" style={{ left: pct(stats.median) }} />
    </div>
  );
}

function Part({ label, stats, scaleMax }: { label: string; stats: PerformanceStats; scaleMax: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium text-white">{label}</h3>
        <p className="text-sm">
          <span className={cn("font-bold", speedClass(stats.mean))}>{formatTime(stats.mean)}</span>
          <span className="text-muted"> mean</span>
        </p>
      </div>
      <div className="mt-2.5 mb-2">
        <RangeBar stats={stats} scaleMax={scaleMax} />
      </div>
      <dl className="grid grid-cols-3 gap-2 text-xs">
        {(["min", "median", "max"] as const).map((key) => (
          <div key={key} className={cn(key === "median" && "text-center", key === "max" && "text-right")}>
            <dt className="text-muted">{key}</dt>
            <dd className="text-ink">{formatTime(stats[key])}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function PerformanceSection({
  performance,
  id,
  className,
}: {
  performance: PerformanceData;
  id: string;
  className?: string;
}) {
  const totalMean = performance.part1.mean + (performance.part2?.mean ?? 0);
  const scaleMax = Math.max(performance.part1.max, performance.part2?.max ?? 0);

  return (
    <section aria-labelledby={id} className={cn("rounded-xl border border-line bg-surface p-4 tabular-nums", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 id={id} className="flex items-center gap-2 font-semibold text-white">
          <Zap className="h-4 w-4 text-aoc-violet" aria-hidden="true" />
          Performance
        </h2>
        <p className="text-right">
          <span className={cn("text-xl font-bold", speedClass(totalMean))}>{formatTime(totalMean)}</span>
          <span className="block text-[11px] text-muted">total runtime</span>
        </p>
      </div>
      <div className="mt-4 grid gap-5 border-t border-line pt-4 sm:grid-cols-2 sm:gap-8 xl:grid-cols-1 xl:gap-5">
        <Part label="Part 1" stats={performance.part1} scaleMax={scaleMax} />
        {performance.part2 && <Part label="Part 2" stats={performance.part2} scaleMax={scaleMax} />}
      </div>
      <p className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
        {performance.part1.runs} runs per part · {performance.runtime} · benchmarked{" "}
        {performance.benchmarkedAt.split("T")[0]}
      </p>
    </section>
  );
}
