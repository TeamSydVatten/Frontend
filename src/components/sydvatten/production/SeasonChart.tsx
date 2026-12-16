import { useState } from "react";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import PlantSelect from "@/components/sydvatten/production/PlantSelect";
import { BASE_OPTIONS } from "@/utils/chart";
import {
  ALL_PLANTS,
  SEASONS,
  formatNumber,
  seasonProduction,
  yearColor,
} from "@/utils/production";
import type { MonthlyProduction } from "@/types/production";
import ChartExportMenu from "@/components/exportMenu/ChartExportMenu";
import { toFileName } from "@/utils/chartExport";
import DescriptionModalButton from "@/components/descriptionModal/DescriptionModalButton";
import { compareProductionPerYearDescription } from "@/data/descriptionData";

const CHART_ID = "production-season";

interface SeasonChartProps {
  monthly: Record<string, MonthlyProduction[]>;
}

// 3.3 Production per season, one bar per year.
export default function SeasonChart({ monthly }: SeasonChartProps) {
  const [plant, setPlant] = useState(ALL_PLANTS);

  const seasons = seasonProduction(monthly[plant]);

  const series = seasons.map((row) => ({
    name: String(row.year),
    data: row.values.map((value) => (value === null ? null : Math.round(value))),
  }));

  const options: ApexOptions = {
    ...BASE_OPTIONS,
    chart: { ...BASE_OPTIONS.chart, id: CHART_ID },
    colors: seasons.map((_, index) => yearColor(index, seasons.length)),
    plotOptions: { bar: { columnWidth: "70%" } },
    xaxis: { categories: SEASONS },
    yaxis: { labels: { formatter: (value) => formatNumber(value) } },
    tooltip: { y: { formatter: (value) => `${formatNumber(value)} m³` } },
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlantSelect value={plant} onChange={setPlant} />
        <ChartExportMenu
          chartId={CHART_ID}
          title="Produktion per säsong"
          subtitle={plant}
          fileName={toFileName("produktion-per-sasong", plant)}
        />
      </div>
      <Chart options={options} series={series} type="bar" height={300} />
      <DescriptionModalButton data={compareProductionPerYearDescription}/>
    </div>
  );
}
