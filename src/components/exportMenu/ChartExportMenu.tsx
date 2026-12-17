import ExportMenu from "@/components/exportMenu/ExportMenu";
import {
  exportChartCsv,
  exportChartExcel,
  exportChartPdf,
  exportChartPng,
} from "@/utils/chartExport";
import type { ChartExportOptions } from "@/types/chart";

/**
 * Exportera-knappen kopplad till ett ApexCharts-diagram.
 * chartId måste vara samma som diagrammets options.chart.id.
 */
const ChartExportMenu = (props: ChartExportOptions) => (
  <ExportMenu
    handlers={{
      png: () => exportChartPng(props),
      csv: () => exportChartCsv(props),
      excel: () => exportChartExcel(props),
      pdf: () => exportChartPdf(props),
    }}
  />
);

export default ChartExportMenu;
