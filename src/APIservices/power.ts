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
 * Elförbrukning per dygn (kWh) för anläggningarna i perioden, alla om inget annat anges.
 * En rad per anläggning och dygn, i samma form som sidorna redan använder.
 */
export async function getPowerDaily(
  fromDate: string,
  toDate: string,
  locations: string[] = POWER_LOCATIONS,
): Promise<{ data: PowerRow[] }> {
  const perLocation = await Promise.all(
    locations.map(async (location) => {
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
