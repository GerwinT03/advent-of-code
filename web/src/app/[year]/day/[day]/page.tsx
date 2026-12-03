import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ExternalLink, Play, Star } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CodeBlock } from "@/components/CodeBlock";
import { PerformanceSection } from "@/components/PerformanceMetrics";
import { VisualizationPlayer } from "@/components/VisualizationPlayer";
import { getSolution, getSolutions } from "@/lib/solutions";
import { getYearConfig, getAvailableYears } from "@/lib/config";
import { cn, padDay, solutionFilename } from "@/lib/utils";
import { dayEmbedMetadata } from "@/lib/discordEmbed";

interface PageProps {
  params: Promise<{ year: string; day: string }>;
}

export function generateStaticParams() {
  const params: { year: string; day: string }[] = [];

  for (const year of getAvailableYears()) {
    const yearConfig = getYearConfig(year);
    if (yearConfig) {
      for (let day = 1; day <= yearConfig.totalDays; day++) {
        params.push({
          year: year.toString(),
          day: day.toString(),
        });
      }
    }
  }

  return params;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { year, day } = await params;
  const solution = getSolution(parseInt(day), parseInt(year));
  if (!solution?.completed) return {};
  return {
    title: `Day ${solution.day}: ${solution.title} (${year})`,
    ...dayEmbedMetadata(parseInt(year), solution.day),
  };
}

const LIT = "border border-aoc-green/35 bg-aoc-darker bg-[linear-gradient(150deg,rgb(0_204_0/0.22)_0%,rgb(0_204_0/0.07)_50%,rgb(0_204_0/0.02)_100%)]";

const NUMERAL =
  "glow-green pointer-events-none absolute -bottom-[0.15em] leading-none font-black tracking-[-0.04em] text-aoc-green opacity-90 select-none";

function DayDoor({ year, day, title, stars }: { year: number; day: number; title: string; stars: number }) {
  return (
    <section
      aria-labelledby="day-title"
      className={cn("@container relative min-h-52 overflow-hidden rounded-2xl p-5 xl:aspect-[6/5] xl:min-h-0", LIT)}
    >
      <div className="relative z-10 max-w-[58%] xl:max-w-none">
        <h2
          id="day-title"
          className="text-2xl leading-tight font-bold tracking-[-0.02em] text-balance text-white sm:text-3xl xl:text-2xl"
        >
          <span className="sr-only">Day {day}: </span>
          {title}
        </h2>
        <div className="mt-2.5 flex items-center gap-1">
          {[1, 2].map((n) => (
            <Star
              key={n}
              aria-hidden="true"
              className={cn("h-5 w-5", n <= stars ? "glow-star fill-aoc-gold text-aoc-gold" : "text-aoc-green/40")}
            />
          ))}
          <span className="ml-2 text-sm text-ink">{stars} / 2 stars</span>
        </div>
        <a
          href={`https://adventofcode.com/${year}/day/${day}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-sm text-aoc-green transition-colors hover:text-aoc-gold"
        >
          View puzzle<span className="sr-only"> on adventofcode.com</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
      <span aria-hidden="true" className={cn(NUMERAL, "-right-[0.03em] text-[clamp(6rem,38cqi,9rem)] xl:text-[50cqi]")}>
        {padDay(day)}
      </span>
    </section>
  );
}

type Neighbour = { day: number; title: string } | null;

const NAV_ROW =
  "group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover";

function DayRow({ year, day, title, isPrev }: { year: number; day: number; title: string; isPrev: boolean }) {
  const Arrow = isPrev ? ArrowLeft : ArrowRight;
  return (
    <Link
      href={`/${year}/day/${day}`}
      aria-label={`${isPrev ? "Previous" : "Next"}: day ${day}, ${title}`}
      className={NAV_ROW}
    >
      <span
        aria-hidden="true"
        className="glow-green w-8 shrink-0 text-center text-xl leading-none font-black tracking-[-0.04em] text-aoc-green transition-colors group-hover:text-aoc-gold"
      >
        {padDay(day)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted">{isPrev ? "Previous day" : "Next day"}</span>
        <span className="block truncate text-sm text-white">{title}</span>
      </span>
      <Arrow
        aria-hidden="true"
        className={cn(
          "h-4 w-4 shrink-0 text-muted transition-transform group-hover:text-white motion-reduce:transition-none",
          isPrev ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"
        )}
      />
    </Link>
  );
}

function DayNav({
  year,
  prev,
  next,
  visualizations = 0,
  className,
}: {
  year: number;
  prev: Neighbour;
  next: Neighbour;
  visualizations?: number;
  className?: string;
}) {
  if (!prev && !next && visualizations === 0) return null;
  return (
    <nav
      aria-label="Day navigation"
      className={cn("divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface", className)}
    >
      {visualizations > 0 && (
        <a href="#visualizations" className={NAV_ROW}>
          <span className="flex w-8 shrink-0 justify-center" aria-hidden="true">
            <Play className="h-4 w-4 fill-aoc-green text-aoc-green" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted">Jump to</span>
            <span className="block text-sm text-white">{visualizations > 1 ? "Visualizations" : "Visualization"}</span>
          </span>
          <ArrowDown
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-y-0.5 group-hover:text-white motion-reduce:transition-none"
          />
        </a>
      )}
      {prev && <DayRow year={year} day={prev.day} title={prev.title} isPrev />}
      {next && <DayRow year={year} day={next.day} title={next.title} isPrev={false} />}
    </nav>
  );
}

export default async function DayPage({ params }: PageProps) {
  const { year: yearStr, day } = await params;
  const year = parseInt(yearStr);
  const dayNum = parseInt(day);

  const yearConfig = getYearConfig(year);
  if (!yearConfig) {
    notFound();
  }

  if (isNaN(dayNum) || dayNum < 1 || dayNum > yearConfig.totalDays) {
    notFound();
  }

  const solution = getSolution(dayNum, year);
  const solutions = getSolutions(year);
  const totalStars = solutions.reduce((sum, s) => sum + s.stars, 0);

  if (!solution || !solution.completed) {
    notFound();
  }

  const prevSolution = solutions[dayNum - 2];
  const nextSolution = solutions[dayNum];
  const prev = prevSolution?.completed ? { day: prevSolution.day, title: prevSolution.title } : null;
  const next = nextSolution?.completed ? { day: nextSolution.day, title: nextSolution.title } : null;
  const hasVisualizations = solution.visualizations.length > 0;

  return (
    <div className="min-h-screen">
      <Header totalStars={totalStars} year={year} />

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:py-8 xl:grid-cols-[18.5rem_minmax(0,1fr)] xl:gap-8">
        <aside className="flex flex-col gap-4 *:shrink-0 xl:sticky xl:top-24 xl:max-h-[calc(100dvh-7rem)] xl:self-start xl:overflow-y-auto xl:[scrollbar-width:thin]">
          <Link
            href={`/${year}`}
            className="inline-flex items-center gap-2 self-start text-sm text-muted transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Calendar
          </Link>

          <DayDoor year={year} day={dayNum} title={solution.title} stars={solution.stars} />

          {solution.performance && (
            <PerformanceSection performance={solution.performance} id="performance-rail" className="hidden xl:block" />
          )}

          <DayNav
            year={year}
            prev={prev}
            next={next}
            visualizations={solution.visualizations.length}
            className="hidden xl:block"
          />
        </aside>

        <div className="min-w-0 space-y-12">
          <section aria-labelledby="solution-title">
            <h2 id="solution-title" className="mb-3 text-lg font-semibold text-white">
              Solution
            </h2>
            <CodeBlock
              code={solution.code}
              filename={solutionFilename(yearConfig, dayNum)}
              language={yearConfig.language === "csharp" ? "csharp" : "typescript"}
            />
          </section>

          {solution.performance && (
            <PerformanceSection performance={solution.performance} id="performance-main" className="xl:hidden" />
          )}

          {hasVisualizations && (
            <section id="visualizations" aria-labelledby="visualizations-title" className="scroll-mt-24">
              <h2 id="visualizations-title" className="mb-3 text-lg font-semibold text-white">
                {solution.visualizations.length > 1 ? "Visualizations" : "Visualization"}
              </h2>
              <div className="space-y-6">
                {solution.visualizations.map((viz) => (
                  <VisualizationPlayer key={viz.id} year={year} day={dayNum} visualization={viz} />
                ))}
              </div>
            </section>
          )}

          <DayNav year={year} prev={prev} next={next} className="xl:hidden" />
        </div>
      </main>

      <Footer />
    </div>
  );
}
