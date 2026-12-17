export interface ChartExportOptions {
  /** Samma id som ligger i diagrammets options.chart.id */
  chartId: string;
  /** Rubrik överst i filen, t.ex. "Vattenflöde över tid" */
  title: string;
  /** Rad under rubriken, t.ex. kommun och vald period */
  subtitle?: string;
  /** Filnamn utan filändelse */
  fileName: string;
}

/** Diagrammets data som tabell: en rubrikrad och en rad per x-värde */
export interface ChartTable {
  headers: string[];
  rows: (string | number | null)[][];
}
