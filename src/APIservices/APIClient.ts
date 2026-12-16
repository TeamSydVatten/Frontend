// ApiClient – en metod per endpoint i den nya API-specen.
// Backend svarar alltid HTTP 200 och lägger den riktiga statusen i body.status.

export const API_URL = "http://localhost:8000";

/* ------------------------------------------------------------------ */
/* Typer                                                               */
/* OBS: radtyperna är antaganden utifrån fältnamn i den gamla koden.   */
/* Justera efter vad backend faktiskt returnerar.                      */
/* ------------------------------------------------------------------ */

export interface ApiResponse<T> {
  status: string;
  count?: number;
  data: T[];
  error?: string;
}
export interface DailyPowerSumRow { date: string;sum_usage: number;}
export interface DailyProductionSumRow {date: string; water_flow: number;}
export interface LakeLevelRow { meter_id: string; date: string; water_level: number; is_normal: boolean }
export interface PrecipitationRow { timestamp: string; precipitation: number; is_predicted: boolean }
export interface FlowRow { meter_id?: string; municipality?: string; timestamp?: string; date?: string; flow: number }
// Timvärden per kommun, L/s. total_sum = total_pos - total_neg
export interface HourlyFlowRow { timestamp: string; total_pos: number; total_neg: number; total_sum: number }
// Dygnsmedel per kommun, L/s (verifierat mot /period/daily/avg).
// Månadsmedel antas ha samma form, inte verifierat.
export interface FlowAvgRow {
  date: string;
  avg_pos: number;
  avg_neg: number;
  avg_sum: number; // netto = avg_pos - avg_neg
}

export interface DailyPowerSumRow {
  date: string;
  sum_usage: number;
}

export interface EnergyRow {
  plant: string;
  date: string;
  energy: number;
}
export interface FlowTotals { municipality: string; year?: number; total_pos: number; total_neg: number; total_sum: number }
export interface YearlyFlowTotals extends FlowTotals { year: number }
// Summa per månad och kommun, liter. Heter avg_* i svaret men är summor
export interface MonthlyFlowSumRow { month: string; avg_pos: number; avg_neg: number; avg_sum: number }
// Medelflöde per verk och dag, L/s
export interface DailyProductionRow { plant: string; date: string; water_flow: number }
// Levererat vatten per kommun och år, i LITER (använd getYearlySumLiters)
export type YearlyDeliveryRow = YearlyFlowTotals;
export interface NetFlowLatestRow { municipality: string; flow_in: number; flow_out: number; flow_total: number }
export interface ProductionRow { plant: string; date?: string; timestamp?: string; water_flow: number }
export interface PowerRow { location: string; timestamp: string; usage: number }
export interface PopulationRow { municipality: string; year: number; population: number }
export interface TemperatureDailyRow { station_id: string; measured_on: string; temp_mean_c: number | null; quality: string; source_period: string;}
export interface TemperatureRow { station: string; date?: string; timestamp?: string; temperature: number;}

export const PLANTS = ["Vombverket", "Ringsjöverket"] as const;

const LITERS_PER_M3 = 1000;

/* ------------------------------------------------------------------ */
/* Klass                                                               */
/* ------------------------------------------------------------------ */

export class ApiClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string = API_URL) {
    this.baseUrl = baseUrl;
  }

  /* ---------- Grundmetoder ---------- */

  private async request<T>(path: string): Promise<ApiResponse<T>> {
    const res = await fetch(`${this.baseUrl}${path}`);
    if (!res.ok) throw new Error(`HTTP ${res.status} för ${path}`);

    const body = await res.json();
    if (body?.status && String(body.status) !== "200") {
      throw new Error(body.error ?? `API-fel ${body.status} för ${path}`);
    }
    return body as ApiResponse<T>;
  }

  private static enc(value: string | number): string {
    return encodeURIComponent(String(value));
  }

  /** ?from_date=...&to_date=... (dag: YYYY-MM-DD, månad: YYYY-MM) */
  private static dates(fromDate: string, toDate: string): string {
    return `?${new URLSearchParams({ from_date: fromDate, to_date: toDate })}`;
  }

  private static years(fromYear: number, toYear: number): string {
    return `?${new URLSearchParams({ from_year: String(fromYear), to_year: String(toYear) })}`;
  }

  /** Backend räknar i liter, frontend i m³. */
  static litersToM3<T extends { total_pos: number; total_neg: number; total_sum: number }>(row: T): T {
    return {
      ...row,
      total_pos: Number(row.total_pos) / LITERS_PER_M3,
      total_neg: Number(row.total_neg) / LITERS_PER_M3,
      total_sum: Number(row.total_sum) / LITERS_PER_M3,
    };
  }

  /* ---------- Test ---------- */

  /** GET / – testa databasen */
  testDatabase() {
    return this.request<unknown>("/");
  }

  /* ---------- Level ---------- */

  /** Alla level-värden för en sjö */
  getLakeLevel(lake: string) {
    return this.request<LakeLevelRow>(`/level/lake/${ApiClient.enc(lake)}`);
  }

  /** Level-värden inom period för en sjö */
  getLakeLevelPeriod(lake: string, fromDate: string, toDate: string) {
    return this.request<LakeLevelRow>(
      `/level/lake/${ApiClient.enc(lake)}/period${ApiClient.dates(fromDate, toDate)}`,
    );
  }

  /** All level-data inom period (alla sjöar) */
  getLevelPeriod(fromDate: string, toDate: string) {
    return this.request<LakeLevelRow>(`/level/period${ApiClient.dates(fromDate, toDate)}`);
  }

  /** Senaste level-värdet för alla sjöar */
  getLevelLatest() {
    return this.request<LakeLevelRow>("/level/latest");
  }

  /* ---------- Flow ---------- */

  /** Alla mätare från flowmaster */
  getMeters() {
    return this.request<string>("/flow/meters");
  }

  /** Timmedel för kommun, L/s. OBS: PLUS/MINUS-skillnad måste räknas ut. */
  getMunicipalityHourlyAvg(municipality: string, fromDate: string, toDate: string) {
    return this.request<HourlyFlowRow>(
      `/flow/municipality/${ApiClient.enc(municipality)}/period/hourly/avg${ApiClient.dates(fromDate, toDate)}`,
    );
  }

  /** Dagsmedel för kommun, L/s */
  getMunicipalityDailyAvg(municipality: string, fromDate: string, toDate: string) {
    return this.request<FlowAvgRow>(
      `/flow/municipality/${ApiClient.enc(municipality)}/period/daily/avg${ApiClient.dates(fromDate, toDate)}`,
    );
  }

  /** Månadsmedel för kommun, L/s (YYYY-MM) */
  getMunicipalityMonthlyAvg(municipality: string, fromMonth: string, toMonth: string) {
    return this.request<FlowAvgRow>(
      `/flow/municipality/${ApiClient.enc(municipality)}/period/monthly/avg${ApiClient.dates(fromMonth, toMonth)}`,
    );
  }

  /** Summa per dag för kommun, liter */
  getMunicipalityDailySum(municipality: string, fromDate: string, toDate: string) {
    return this.request<FlowTotals>(
      `/flow/municipality/${ApiClient.enc(municipality)}/period/daily/sum${ApiClient.dates(fromDate, toDate)}`,
    );
  }

  /** Summa per månad för kommun, liter (YYYY-MM) */
  getMunicipalityMonthlySum(municipality: string, fromMonth: string, toMonth: string) {
    const query = new URLSearchParams({ from_month: fromMonth, to_month: toMonth });
    return this.request<MonthlyFlowSumRow>(
      `/flow/municipality/${ApiClient.enc(municipality)}/period/monthly/sum?${query}`,
    );
  }

  /** Senaste flödet (in, ut, total) för kommun, L/s */
  getMunicipalityLatest(municipality: string) {
    return this.request<NetFlowLatestRow>(`/flow/municipality/${ApiClient.enc(municipality)}/latest`);
  }

  /** Total summa levererat vatten för kommun under period. Returnerar m³ (konverterat från liter). */
  async getMunicipalityPeriodSum(municipality: string, fromDate: string, toDate: string) {
    const res = await this.request<FlowTotals>(
      `/flow/municipality/${ApiClient.enc(municipality)}/period/sum${ApiClient.dates(fromDate, toDate)}`,
    );
    return { ...res, data: res.data.map(ApiClient.litersToM3) };
  }

  /** Total summa levererat vatten per kommun och år, i m³ (konverterat från liter). Rader: { municipality, year, total_pos, total_neg, total_sum } */
  async getYearlySum(fromYear: number, toYear: number) {
    const res = await this.request<YearlyFlowTotals>(`/flow/period/yearly/sum${ApiClient.years(fromYear, toYear)}`);
    const data: YearlyFlowTotals[] = res.data.map((row) => ApiClient.litersToM3<YearlyFlowTotals>(row));
    return { ...res, data };
  }

  /** Samma som getYearlySum, men RÅTT i liter (ingen konvertering till m³). */
  getYearlySumLiters(fromYear: number, toYear: number) {
    return this.request<YearlyFlowTotals>(`/flow/period/yearly/sum${ApiClient.years(fromYear, toYear)}`);
  }

  /* ---------- Production ---------- */

  /** Senaste produktionsdatapunkten för båda verken, L/s */
  getProductionLatest() {
    return this.request<ProductionRow>("/production/latest");
  }

  getProductionHourlyAvg(plant: string, fromDate: string, toDate: string) {
    return this.request<ProductionRow>(
      `/production/plant/${ApiClient.enc(plant)}/period/hourly/avg${ApiClient.dates(fromDate, toDate)}`,
    );
  }

  getProductionDailyAvg(plant: string, fromDate: string, toDate: string) {
    return this.request<DailyProductionRow>(
      `/production/plant/${ApiClient.enc(plant)}/period/daily/avg${ApiClient.dates(fromDate, toDate)}`,
    );
  }

  getProductionDailySum(plant: string, fromDate: string, toDate: string) {
  return this.request<DailyProductionSumRow>(
    `/production/plant/${ApiClient.enc(plant)}/period/daily/sum${ApiClient.dates(fromDate, toDate)}`
  );
  }

  /* ---------- Precipitation ---------- */

  getPrecipitation(lake: string) {
    return this.request<PrecipitationRow>(`/precipitation/lake/${ApiClient.enc(lake)}`);
  }

  getPrecipitationPeriod(lake: string, fromDate: string, toDate: string) {
    return this.request<PrecipitationRow>(
      `/precipitation/lake/${ApiClient.enc(lake)}/period${ApiClient.dates(fromDate, toDate)}`,
    );
  }

  /* ---------- Power ---------- */

  getPowerHourlySum(location: string, fromDate: string, toDate: string) {
    return this.request<PowerRow>(
      `/power/location/${ApiClient.enc(location)}/period/hourly/sum${ApiClient.dates(fromDate, toDate)}`,
    );
  }

  getPowerDailyAvg(location: string, fromDate: string, toDate: string) {
    return this.request<PowerRow>(
      `/power/location/${ApiClient.enc(location)}/period/daily/avg${ApiClient.dates(fromDate, toDate)}`,
    );
  }

  /** YYYY-MM */
  getPowerMonthlyAvg(location: string, fromMonth: string, toMonth: string) {
    return this.request<PowerRow>(
      `/power/location/${ApiClient.enc(location)}/period/monthly/avg${ApiClient.dates(fromMonth, toMonth)}`,
    );
  }

  getPowerDailySum(location: string, fromDate: string, toDate: string) {
  return this.request<DailyPowerSumRow>(
    `/power/location/${ApiClient.enc(location)}/period/daily/sum${ApiClient.dates(fromDate, toDate)}`
  );
  }

  /** YYYY-MM */
  getPowerMonthlySum(location: string, fromMonth: string, toMonth: string) {
    return this.request<PowerRow>(
      `/power/location/${ApiClient.enc(location)}/period/monthly/sum${ApiClient.dates(fromMonth, toMonth)}`,
    );
  }

  /** Total elanvändning per år för alla platser */
  getPowerYearlySum(fromYear: number, toYear: number) {
    return this.request<PowerRow>(`/power/period/yearly/sum${ApiClient.years(fromYear, toYear)}`);
  }

  /* ---------- Population ---------- */

  getPopulation() {
    return this.request<PopulationRow>("/population/data");
  }

  getPopulationLatest() {
    return this.request<PopulationRow>("/population/latest");
  }

  getPopulationByMunicipality(municipality: string) {
    return this.request<PopulationRow>(`/population/municipality/${ApiClient.enc(municipality)}`);
  }

  getPopulationByMunicipalityLatest(municipality: string) {
    return this.request<PopulationRow>(`/population/municipality/${ApiClient.enc(municipality)}/latest`);
  }

  /* ---------- Temperature ---------- */

  getTemperatureLatest(station: string) {
    return this.request<TemperatureRow>(`/temperature/station/${ApiClient.enc(station)}/latest`);
  }

  getTemperatureDailyAvg(station: string, fromDate: string, toDate: string) {
  return this.request<TemperatureDailyRow>(
    `/temperature/station/${ApiClient.enc(station)}/period/daily/avg${ApiClient.dates(fromDate, toDate)}`
    );
  }

  /** YYYY-MM */
  getTemperatureMonthlyAvg(station: string, fromMonth: string, toMonth: string) {
    return this.request<TemperatureRow>(
      `/temperature/station/${ApiClient.enc(station)}/period/monthly/avg${ApiClient.dates(fromMonth, toMonth)}`,
    );
  }
}

/** Färdig instans att importera: import api from "@/api/ApiClient" */
const api = new ApiClient();
export default api;