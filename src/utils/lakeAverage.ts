import type { ChartPoint } from "@/types/lake";
import type { DateRangeValue } from "@/types/dateRange";

const YEARS = 5;

export function fiveYearAverage(
  daily: ChartPoint[],
  { from, to }: DateRangeValue, window: "previous" | "includingSelected" = "previous") {
    const values = new Map(daily.map(({ x, y }) => [x, y]));
    const firstOffset = window === "includingSelected" ? 0 : 1;

  // Store the calculated averages
  const points: { x: number; y: number | null }[] = [];


  const day = new Date(from.getFullYear(), from.getMonth(), from.getDate());


  for (; day <= to; day.setDate(day.getDate() + 1)) {
    let sum = 0;
    let count = 0;

    // Collect values from the previous five years
    for (let offset = firstOffset; offset < firstOffset + YEARS; offset++) {
      const past = new Date(
        day.getFullYear() - offset,
        day.getMonth(),
        day.getDate()
      );

      //stoppar om vi går över månadsskiftet (29 feb)
      if (past.getMonth() !== day.getMonth()) break;

      const value = values.get(past.getTime());

      
      if (value === undefined || !Number.isFinite(value)) break;

      sum += value;
      count++;
    }

    // Only calculate an average when all five years exist
    points.push({
      x: day.getTime(),
      y: count === YEARS ? sum / YEARS : null,
    });
  }

  return points;
}