export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://aoc.gerwint.live").replace(/\/+$/, "");
export const AUTHOR = "GerwinT";
export const SITE_NAME = `${AUTHOR}'s Advent of Code`;

export function absoluteUrl(pathname: string): string {
  return `${SITE_URL}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}
