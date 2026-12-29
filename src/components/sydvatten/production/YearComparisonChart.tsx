import { useState } from "react";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import PlantSelect from "@/components/sydvatten/production/PlantSelect";
import { BASE_OPTIONS, PLANT_COLORS, yearColor } from "@/utils/chart";
import { useTheme } from "@/context/ThemeContext";
import {
  ALL_PLANTS,
  MONTH_NAMES,
  formatNumber,
} from "@/utils/production";
import type { MonthlyProduction } from "@/types/production";
import ChartExportMenu from "@/components/exportMenu/ChartExportMenu";
import { toFileName } from "@/utils/chartExport";
import DescriptionModalButton from "@/components/sydvatten/descriptionModal/DescriptionModalButton";
import { yearComparisonDescription } from "@/data/descriptionData";

const CHART_ID = "production-year-comparison";

interface YearComparisonChartProps {
  monthly: Record<string, MonthlyProduction[]>;
}

// 3.2 Production per month, one line per year.
export default function YearComparisonChart({ monthly }: YearComparisonChartProps) {
  const { theme } = useTheme();
  const [plant, setPlant] = useState(ALL_PLANTS);

  const rows = monthly[plant];
  const years = [...new Set(rows.map((row) => row.month.slice(0, 4)))].sort();

  const series = years.map((year) => ({
    name: year,
    data: MONTH_NAMES.map((_, index) => {
      const month = `${year}-${String(index + 1).padStart(2, "0")}`;
      const row = rows.find((r) => r.month === month);
      return row ? Math.round(row.m3) : null;
    }),
  }));

  const options: ApexOptions = {
    ...BASE_OPTIONS,
    chart: { ...BASE_OPTIONS.chart, id: CHART_ID },
    colors: years.map((_, index) => yearColor(index, years.length, theme, PLANT_COLORS[plant])),
    stroke: { width: 2, curve: "smooth" },
    xaxis: { categories: MONTH_NAMES },
    yaxis: { labels: { formatter: (value) => formatNumber(value) } },
    tooltip: { y: { formatter: (value) => `${formatNumber(value)} m³` } },
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlantSelect value={plant} onChange={setPlant} />
        <ChartExportMenu
          chartId={CHART_ID}
          title="Jämför år"
          subtitle={plant}
          fileName={toFileName("jamfor-ar", plant)}
        />
      </div>
      <Chart options={options} series={series} type="line" height={300} />
            
            <DescriptionModalButton data={yearComparisonDescription}/>
    </div>
  );
}
