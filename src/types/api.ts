// Typer för svaren från backend-API:t.
// OBS: radtyperna är antaganden utifrån fältnamn i den gamla koden.
// Justera efter vad backend faktiskt returnerar.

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
