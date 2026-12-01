import { buildDayEmbed, embedJsonResponse } from "@/lib/discordEmbed";
import { completedDayParams } from "../static-params";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = completedDayParams;

export async function GET(_req: Request, { params }: { params: Promise<{ year: string; day: string }> }) {
  const { year, day } = await params;
  return embedJsonResponse(buildDayEmbed(parseInt(year), parseInt(day)));
}
