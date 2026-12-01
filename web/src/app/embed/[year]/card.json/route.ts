import { getAvailableYears } from "@/lib/config";
import { buildYearEmbed, embedJsonResponse } from "@/lib/discordEmbed";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAvailableYears().map((year) => ({ year: year.toString() }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  return embedJsonResponse(buildYearEmbed(parseInt(year)));
}
