import { getAvailableYears } from "@/lib/config";
import { getSolutions } from "@/lib/solutions";

export function completedDayParams() {
  return getAvailableYears().flatMap((year) =>
    getSolutions(year)
      .filter((s) => s.completed)
      .map((s) => ({ year: year.toString(), day: s.day.toString() })),
  );
}
