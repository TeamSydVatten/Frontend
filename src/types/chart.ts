export interface ChartPngOptions {
  /** Samma id som ligger i diagrammets options.chart.id */
  chartId: string;
  /** Rubrik överst i bilden, t.ex. "Vattenflöde över tid" */
  title: string;
  /** Rad under rubriken, t.ex. kommun och vald period */
  subtitle?: string;
  /** Filnamn utan .png */
  fileName: string;
}
