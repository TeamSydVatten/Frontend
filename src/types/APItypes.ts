export interface FlowReading {
  meter_id: string; //Date
  timestamp: string;         
  water_flow: number;
  is_normal: boolean | null;
}

export interface FlowResponse {
  status: string;            
  count: number;
  data: FlowReading[];
}

export interface LakeLevelRow {
  meter_id: string;
  date: string; // "2026-09-29"
  water_level: number;
  is_normal: boolean | null;
}

export interface LakeLevelResponse {
  status: string;
  count: number;
  data: LakeLevelRow[];
}

export type NetFlowResponse = {
  status: string;
  municipality: string;
  data: { total_pos: number; total_neg: number; total_sum: number }[];
  error?: string;
}

export type PopulationRow = {
  municipality: string;
  population: number;
  year: number;
}

export type PopulationResponse = {
  status: string;
  count: number;
  data: PopulationRow[];
}

export type YearlyFlowResponse = {
  status: string;
  data: {
    municipality: string;
    year: number;
    total_pos: number;
    total_neg: number;
    total_sum: number;
  }[];
};


// /flow/period/municipality/{kommun}/daily – dagligt medelflöde i L/s
export interface DailyFlowRow {
  date: string; // "2026-09-30T00:00:00+02:00"
  avg_pos: number;
  avg_neg: number;
  avg_sum: number; // netto = PLUS − MINUS
}

export interface DailyFlowResponse {
  status: string;
  municipality: string;
  from_date: string;
  to_date: string;
  data: DailyFlowRow[];
}

export interface PrecipitationRow {
  timestamp: string;
  precipitation: number;
}

export interface PrecipitationResponse {
  status: string;
  data: PrecipitationRow[];
}

export interface TemperatureRow {
  station_id: string;
  measured_on: string;
  temp_mean_c: number | null;
  quality: string;
  source_period: string;
}

export interface TemperatureResponse {
  status: string;
  count?: number;
  data: TemperatureRow[];
}
