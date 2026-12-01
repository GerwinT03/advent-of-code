import { getDayEmbedData } from "@/lib/discordEmbed";
import { renderBanner } from "@/lib/embedBanner";
import { padDay } from "@/lib/utils";
import { completedDayParams } from "../static-params";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = completedDayParams;

export async function GET(_req: Request, { params }: { params: Promise<{ year: string; day: string }> }) {
  const { year: yearStr, day: dayStr } = await params;
  const year = parseInt(yearStr);
  const day = parseInt(dayStr);
  const data = getDayEmbedData(year, day);
  if (!data) return new Response("Not found", { status: 404 });

  return renderBanner({
    numeral: padDay(day),
    eyebrow: `${year} · Day ${day}`,
    title: data.solution.title,
    stars: { kind: "pair", lit: data.solution.stars },
  });
}
