import type { Metadata } from "next";
import { getYearConfig } from "./config";
import { getSolutions, type DaySolution } from "./solutions";
import { absoluteUrl, AUTHOR, SITE_NAME } from "./site";
import { formatTime } from "./utils";

const GOLD = 0xffff66;
const SILVER = 0x9999cc;

type Emoji = { name: string };
type LinkButton = { type: 2; style: 5; label: string; emoji?: Emoji; url: string };
type Component =
  | { type: 1; components: LinkButton[] }
  | { type: 10; content: string }
  | { type: 12; items: { media: { url: string }; description?: string }[] }
  | { type: 14 };
export type ComponentEmbed = {
  component: { type: 17; accent_color: number; components: Component[] };
};

function linkButton(emoji: string, label: string, pathname: string): LinkButton {
  return { type: 2, style: 5, label, emoji: { name: emoji }, url: absoluteUrl(pathname) };
}

// Component embeds render a stricter markdown subset than chat: a single newline
// is a soft break (joined with a space) and "-#" subtext isn't supported, so
// every line gets its own Text Display and the footer uses italics instead.
function textLines(lines: string[]): Component[] {
  return lines.map((content) => ({ type: 10, content }));
}

function yearStats(year: number) {
  const solutions = getSolutions(year);
  const completed = solutions.filter((s) => s.completed);
  const totalStars = solutions.reduce((sum, s) => sum + s.stars, 0);
  const benchmarked = solutions.filter((s) => s.performance);
  const totalRuntimeMs = benchmarked.reduce(
    (sum, s) => sum + s.performance!.part1.mean + (s.performance!.part2?.mean ?? 0),
    0,
  );
  return {
    solutions,
    completed,
    totalStars,
    latest: completed.at(-1) ?? null,
    totalRuntimeMs: benchmarked.length > 0 ? totalRuntimeMs : null,
  };
}

// Paths ------------------------------------------------------------------

export const dayPath = (year: number, day: number) => `/${year}/day/${day}`;
export const yearPath = (year: number) => `/${year}`;

// Bump the banner URL whenever the stars change so Discord's media cache refreshes.
export const dayBannerPath = (s: DaySolution, year: number) => `/embed/${year}/${s.day}/banner.png?v=${s.stars}`;
export const yearBannerPath = (year: number, stars: number) => `/embed/${year}/banner.png?v=${stars}`;

// Day card ---------------------------------------------------------------

function partLine(part: 1 | 2, solved: boolean, medianMs: number | undefined): string {
  if (!solved) return `▫️ **Part ${part}** · *not solved yet*`;
  return medianMs === undefined ? `⭐ **Part ${part}** · solved` : `⭐ **Part ${part}** · \`${formatTime(medianMs)}\``;
}

export function getDayEmbedData(year: number, day: number) {
  const yearConfig = getYearConfig(year);
  if (!yearConfig) return null;
  const stats = yearStats(year);
  const solution = stats.solutions.find((s) => s.day === day);
  if (!solution?.completed) return null;
  return { yearConfig, stats, solution };
}

export function buildDayEmbed(year: number, day: number): ComponentEmbed | null {
  const data = getDayEmbedData(year, day);
  if (!data) return null;
  const { yearConfig, stats, solution } = data;
  const perf = solution.performance;

  const footer = [
    perf ? `Median of ${perf.part1.runs} runs` : null,
    `${stats.totalStars} / ${yearConfig.maxStars} stars in ${year}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    component: {
      type: 17,
      accent_color: solution.stars >= 2 ? GOLD : SILVER,
      components: [
        {
          type: 12,
          items: [
            {
              media: { url: absoluteUrl(dayBannerPath(solution, year)) },
              description: `${AUTHOR} · Advent of Code ${year} · Day ${day}: ${solution.title}`,
            },
          ],
        },
        ...textLines([
          partLine(1, solution.stars >= 1, perf?.part1.median),
          partLine(2, solution.stars >= 2, perf?.part2?.median),
          `*${footer}*`,
        ]),
        { type: 14 },
        {
          type: 1,
          components: [
            linkButton("🎄", "Solution", dayPath(year, day)),
            linkButton("📅", `${year} Calendar`, yearPath(year)),
          ],
        },
      ],
    },
  };
}

// Year card --------------------------------------------------------------

export function buildYearEmbed(year: number): ComponentEmbed | null {
  const yearConfig = getYearConfig(year);
  if (!yearConfig) return null;
  const stats = yearStats(year);

  const lines = [`🎄 **${stats.completed.length} / ${yearConfig.totalDays}** days solved`];
  if (stats.totalRuntimeMs !== null) lines.push(`⏱️ Total runtime · \`${formatTime(stats.totalRuntimeMs)}\``);

  const buttons = [linkButton("📅", "Calendar", yearPath(year))];
  if (stats.latest) {
    buttons.push(linkButton("🎄", `Latest: ${stats.latest.title}`.slice(0, 80), dayPath(year, stats.latest.day)));
  }

  return {
    component: {
      type: 17,
      accent_color: GOLD,
      components: [
        {
          type: 12,
          items: [
            {
              media: { url: absoluteUrl(yearBannerPath(year, stats.totalStars)) },
              description: `${AUTHOR} · Advent of Code ${year} · ${stats.totalStars} / ${yearConfig.maxStars} stars`,
            },
          ],
        },
        ...textLines(lines),
        { type: 14 },
        { type: 1, components: buttons },
      ],
    },
  };
}

// Page metadata ----------------------------------------------------------

function embedMetadata(opts: {
  cardPath: string;
  pagePath: string;
  bannerPath: string;
  title: string;
  description: string;
}): Metadata {
  const banner = { url: absoluteUrl(opts.bannerPath), width: 1200, height: 400, alt: opts.title };
  return {
    icons: {
      other: [{ rel: "discord:component-embed", url: absoluteUrl(opts.cardPath), type: "application/json" }],
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: opts.title,
      description: opts.description,
      url: absoluteUrl(opts.pagePath),
      images: [banner],
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: [banner] },
  };
}

export function dayEmbedMetadata(year: number, day: number): Metadata {
  const data = getDayEmbedData(year, day);
  if (!data) return {};
  const { solution } = data;
  const perf = solution.performance;
  const parts = [solution.stars >= 2 ? "Both parts solved" : solution.stars === 1 ? "Part 1 solved" : "In progress"];
  if (perf) {
    parts.push(`Part 1 ${formatTime(perf.part1.median)}`);
    if (solution.stars >= 2 && perf.part2) parts.push(`Part 2 ${formatTime(perf.part2.median)}`);
  }
  return embedMetadata({
    cardPath: `/embed/${year}/${day}/card.json`,
    pagePath: dayPath(year, day),
    bannerPath: dayBannerPath(solution, year),
    title: `Day ${day}: ${solution.title} · ${AUTHOR}'s Advent of Code ${year}`,
    description: parts.join(" · "),
  });
}

export function yearEmbedMetadata(year: number): Metadata {
  const yearConfig = getYearConfig(year);
  if (!yearConfig) return {};
  const stats = yearStats(year);
  return embedMetadata({
    cardPath: `/embed/${year}/card.json`,
    pagePath: yearPath(year),
    bannerPath: yearBannerPath(year, stats.totalStars),
    title: `${AUTHOR}'s Advent of Code ${year}`,
    description: `${stats.totalStars} / ${yearConfig.maxStars} stars · ${stats.completed.length} / ${yearConfig.totalDays} days solved`,
  });
}

export function yearBannerData(year: number) {
  const yearConfig = getYearConfig(year);
  if (!yearConfig) return null;
  return { yearConfig, stats: yearStats(year) };
}

export function embedJsonResponse(embed: ComponentEmbed | null): Response {
  if (!embed) return new Response("Not found", { status: 404 });
  return new Response(JSON.stringify(embed), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
