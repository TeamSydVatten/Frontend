import fetchAPI from "@/APIservices/APIClient";
import { POWER_LOCATIONS, getPowerDaily } from "@/APIservices/power";
import { PLANTS, getDailyProduction, getPopulation } from "@/APIservices/sydvatten";
import { municipalities } from "@/data/municipalities";
import { monthlyProduction, totalPopulationFor } from "@/utils/production";
import { ALL_PLACES } from "./kpiOptions";
import type { AnalysisSource, MonthlyValues } from "@/types/analysis";

// Alla månader mellan två datum, t.ex. ["2025-01", "2025-02", ...]
export function monthsBetween(from: string, to: string) {
  const months: string[] = [];
  let year = Number(from.slice(0, 4));
  let month = Number(from.slice(5, 7));
  const last = to.slice(0, 7);

  while (`${year}-${String(month).padStart(2, "0")}` <= last) {
    months.push(`${year}-${String(month).padStart(2, "0")}`);
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
  }
  return months;
}

// Samma datum n år bakåt, "2025-03-01" -> "2024-03-01". 29 feb blir 28 feb.
export function yearsBack(date: string, n: number) {
  const rest = date.slice(4) === "-02-29" ? "-02-28" : date.slice(4);
  return `${Number(date.slice(0, 4)) - n}${rest}`;
}

// Slår ihop värden till ett per månad, antingen summa eller medel
function perMonth(
  rows: { date: string; value: number }[],
  from: string,
  to: string,
  how: "sum" | "avg",
) {
  const sums: MonthlyValues = {};
  const counts: MonthlyValues = {};

  for (const row of rows) {
    const day = row.date.slice(0, 10);
    if (day < from || day > to) continue;
    const month = day.slice(0, 7);
    sums[month] = (sums[month] ?? 0) + row.value;
    counts[month] = (counts[month] ?? 0) + 1;
  }

  if (how === "sum") return sums;

  const averages: MonthlyValues = {};
  for (const month in sums) averages[month] = sums[month] / counts[month];
  return averages;
}

export async function fetchMonthly(
  { kpi, place }: AnalysisSource,
  from: string,
  to: string,
): Promise<MonthlyValues> {
  // En plats, eller alla om "Alla" är valt
  const only = (names: string[]) => (place === ALL_PLACES ? names : [place]);

  if (kpi === "electricity") {
    const res = await getPowerDaily(from, to, only(POWER_LOCATIONS));
    return perMonth(res.data.map((r) => ({ date: r.timestamp, value: r.usage })), from, to, "sum");
  }

  if (kpi === "waterProduction") {
    const perPlant = await Promise.all(only(PLANTS).map((plant) => getDailyProduction(plant, from, to)));
    const result: MonthlyValues = {};
    for (const row of monthlyProduction(perPlant.flat())) result[row.month] = row.m3;
    return result;
  }

  // Nederbörd och nivå finns bara per sjö
  if (kpi === "precipitation") {
    const res = await fetchAPI.getPrecipitation(place);
    return perMonth(res.data.map((r) => ({ date: r.timestamp, value: r.precipitation })), from, to, "sum");
  }

  if (kpi === "waterLevel") {
    const res = await fetchAPI.getLakeLevel(place);
    return perMonth(res.data.map((r) => ({ date: r.date, value: r.water_level })), from, to, "avg");
  }

  // Befolkning finns bara per år, så samma värde för alla månader det året
  const rows = await getPopulation();
  const names = only(municipalities.map((m) => m.name));
  const result: MonthlyValues = {};
  for (const month of monthsBetween(from, to)) {
    result[month] = totalPopulationFor(rows, names, Number(month.slice(0, 4)));
  }
  return result;
}

// Ett värde för hela perioden. null om någon månad saknar data,
// annars ser ett halvt år ut som en minskning.
export async function fetchPeriodTotal(
  source: AnalysisSource,
  from: string,
  to: string,
): Promise<number | null> {
  const monthly = await fetchMonthly(source, from, to);
  const months = monthsBetween(from, to);
  if (months.some((month) => monthly[month] === undefined)) return null;

  const sum = months.reduce((total, month) => total + monthly[month], 0);
  // Nivå och befolkning går inte att summera, där blir det ett medel
  return source.kpi === "waterLevel" || source.kpi === "population" ? sum / months.length : sum;
}
