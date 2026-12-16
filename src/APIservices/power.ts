import fetchAPI from "@/APIservices/APIClient";
import type { PowerRow } from "@/types/api";

// Backend har bara el per anläggning, ingen endpoint som listar dem.
// Namnen är samma som "location" i databasen.
export const POWER_LOCATIONS = [
  "Vombverket",
  "Ringsjöverket",
  "Teckomatorp pumpstation",
  "Äktaboden pumpstation",
  "Eksholm pumpstation",
  "Gunnestorp tryckstegringsstation",
  "Källby pumpstation",
  "Ringsjöholm pumpstation",
];

// Så som /power/location/{location}/period/daily/sum svarar
interface DailyPowerSum {
  date: string;
  sum_usage: number;
}

/**
 * Elförbrukning per dygn (kWh) för alla anläggningar i perioden.
 * En rad per anläggning och dygn, i samma form som sidorna redan använder.
 */
export async function getPowerDaily(fromDate: string, toDate: string): Promise<{ data: PowerRow[] }> {
  const perLocation = await Promise.all(
    POWER_LOCATIONS.map(async (location) => {
      const response = await fetchAPI.getPowerDailySum(location, fromDate, toDate);
      return (response.data as unknown as DailyPowerSum[]).map((row) => ({
        location,
        timestamp: row.date,
        usage: row.sum_usage,
      }));
    }),
  );
  return { data: perLocation.flat() };
}
