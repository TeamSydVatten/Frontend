export interface ChartPoint {
  x: number; // tid i millisekunder
  y: number;
}

export interface LakeSeries {
  name: string;
  type: "line" | "area" | "bar";
  data: ChartPoint[];
  color?: string;
  axis?: "left" | "right" | "temperature"; // standard: left
  unit?: string; // t.ex. "m", "mm", "°C"
}

export interface HistoryRow {
  label: string;        // t.ex. "2025"
  color: string;        // årets färg
  series: LakeSeries[]; // samma serier som huvuddiagrammet, för det året
}
