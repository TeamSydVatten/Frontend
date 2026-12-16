import { useMemo } from "react";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";

interface YearBarChartProps {
  chartId: string;
  seriesName: string;
  categories: string[];
  values: number[];
  colors: string[];
  unit: string;
  decimals?: number;
  height?: number;
}

export default function YearBarChart({
  chartId, seriesName, categories, values, colors, unit, decimals = 2, height = 320,
}: YearBarChartProps) {
  const options: ApexOptions = useMemo(
    () => ({
      colors,
      chart: {
        id: chartId,
        type: "bar",
        fontFamily: "Outfit, sans-serif",
        toolbar: { show: false },
        zoom: { enabled: false },
      },
      legend: { show: false },
      plotOptions: {
        bar: {
          distributed: true,
          columnWidth: "45%",
          borderRadius: 4,
          dataLabels: { position: "top" },
        },
      },
      dataLabels: {
        enabled: true,
        offsetY: -22,
        formatter: (v: string | number | number[]) => Number(v).toFixed(decimals),
        style: { fontSize: "12px", colors: ["#6B7280"] },
      },
      grid: {
        xaxis: { lines: { show: false } },
        yaxis: { lines: { show: true } },
      },
      xaxis: {
        categories,
        labels: { style: { colors: "#6B7280" } },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        labels: {
          formatter: (v: number) =>
            Number.isFinite(v) ? `${v.toFixed(decimals)} ${unit}` : "",
          style: { colors: ["#6B7280"] },
        },
      },
      tooltip: {
        y: { formatter: (v: number) => `${v.toFixed(decimals)} ${unit}` },
      },
      noData: { text: "Ingen data för perioden" },
    }),
    [chartId, categories, colors, unit, decimals],
  );

  return (
    <Chart
      options={options}
      series={[{ name: seriesName, data: values }]}
      type="bar"
      height={height}
    />
  );
}