import { getAvailableYears } from "@/lib/config";
import { yearBannerData } from "@/lib/discordEmbed";
import { renderBanner } from "@/lib/embedBanner";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAvailableYears().map((year) => ({ year: year.toString() }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ year: string }> }) {
  const { year: yearStr } = await params;
  const year = parseInt(yearStr);
  const data = yearBannerData(year);
  if (!data) return new Response("Not found", { status: 404 });

  return renderBanner({
    numeral: String(year % 100).padStart(2, "0"),
    eyebrow: `${data.stats.completed.length} / ${data.yearConfig.totalDays} days`,
    title: String(year),
    stars: { kind: "count", value: data.stats.totalStars, max: data.yearConfig.maxStars },
  });
}
