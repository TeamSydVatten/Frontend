import ExportMenu from "@/components/exportMenu/ExportMenu";
import { exportChartPng } from "@/utils/chartExport";
import type { ChartPngOptions } from "@/types/chart";

/**
 * Exportera-knappen kopplad till ett ApexCharts-diagram.
 * chartId måste vara samma som diagrammets options.chart.id.
 */
const ChartExportMenu = (props: ChartPngOptions) => (
  <ExportMenu onExportPng={() => exportChartPng(props)} />
);

export default ChartExportMenu;
