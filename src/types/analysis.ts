import type { ReactNode } from "react";

export type KpiId =
  | "electricity"
  | "waterProduction"
  | "precipitation"
  | "waterLevel"
  | "population";

/** En sjö, ett verk eller en kommun som går att välja för en datakälla */
export interface Place {
  /** Det som skickas till API:et, ALL_PLACES = summan av alla */
  id: string;
  name: string;
}

export interface KpiOption {
  id: KpiId;
  /** Nyckel i common.json under analysis.kpiSelector.sources */
  labelKey: string;
  unit: string;
  icon: ReactNode;
  /** Första platsen är förvald */
  places: Place[];
}

/** En vald datakälla, t.ex. vattennivå i Vombsjön */
export interface AnalysisSource {
  kpi: KpiId;
  place: string;
}

/** Allt som KPI-väljaren håller koll på. Diagrammet (issue #11) läser samma objekt. */
export interface AnalysisSelection {
  sources: (AnalysisSource | null)[];
  period: { from: string; to: string };
  historical: { enabled: boolean; years: number };
}

// månad ("2025-03") -> värde
export type MonthlyValues = Record<string, number>;

export type KpiKey = "electric" | "precipitation" | "water";
