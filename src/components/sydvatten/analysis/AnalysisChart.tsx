import { useEffect, useState } from "react";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import { useTranslation } from "react-i18next";
import Button from "@/components/ui/button/Button";
import { BASE_OPTIONS } from "@/utils/chart";
import { formatMonth, formatNumber } from "@/utils/production";
import { fetchMonthly, monthsBetween } from "./analysisData";
import { kpiOptionById } from "./kpiOptions";
import type { AnalysisSelection, KpiId, MonthlyValues } from "@/types/analysis";
import ChartExportMenu from "@/components/exportMenu/ChartExportMenu";
import { toFileName } from "@/utils/chartExport";

const CHART_ID = "analysis-chart";

const COLORS: Record<KpiId, string> = {
  electricity: "#465fff",
  waterProduction: "#f79009",
  precipitation: "#36bffa",
  waterLevel: "#7a5af8",
  population: "#12b76a",
};

type ChartType = "line" | "bar" | "area";
const CHART_TYPES: ChartType[] = ["line", "bar", "area"];

export default function AnalysisChart({ selection }: { selection: AnalysisSelection }) {
  const { t } = useTranslation();
  const [chartType, setChartType] = useState<ChartType>("line");
  const [result, setResult] = useState<{ key: string; data: Partial<Record<KpiId, MonthlyValues>> } | null>(null);

  const sources = selection.sources.filter((id): id is KpiId => id !== null);
  const sourcesKey = sources.join(",");
  const { from, to } = selection.period;
  const key = `${sourcesKey}|${from}|${to}`;

  useEffect(() => {
    let cancelled = false;
    const ids = (sourcesKey ? sourcesKey.split(",") : []) as KpiId[];

    // Saknas data för en källa visas den bara tom, resten av diagrammet funkar ändå
    Promise.all(
      ids.map((id) =>
        fetchMonthly(id, from, to).catch((err) => {
          console.error(`Kunde inte hämta ${id}:`, err);
          return {};
        }),
      ),
    ).then((values) => {
      if (cancelled) return;
      const data: Partial<Record<KpiId, MonthlyValues>> = {};
      ids.forEach((id, i) => (data[id] = values[i]));
      setResult({ key: `${sourcesKey}|${from}|${to}`, data });
    });

    return () => {
      cancelled = true;
    };
  }, [sourcesKey, from, to]);

  const loading = result?.key !== key;
  const data = result?.data ?? {};
  const months = monthsBetween(from, to);

  const seriesName = (id: KpiId) => `${t(kpiOptionById[id].labelKey)} (${kpiOptionById[id].unit})`;
  // Vattennivån ändras bara några cm, så den behöver decimaler
  const decimals = (id: KpiId) => (id === "waterLevel" ? 2 : 0);

  const series = sources.map((id) => ({
    name: seriesName(id),
    data: months.map((month) => data[id]?.[month] ?? null),
  }));

  const options: ApexOptions = {
    ...BASE_OPTIONS,
    chart: { ...BASE_OPTIONS.chart, id: CHART_ID },
    colors: sources.map((id) => COLORS[id]),
    stroke: { curve: "smooth", width: chartType === "bar" ? 0 : 2 },
    fill: chartType === "area" ? { type: "gradient", gradient: { opacityFrom: 0.4, opacityTo: 0 } } : { opacity: 1 },
    xaxis: {
      categories: months.map(formatMonth),
      tickAmount: 12,
      labels: { rotate: -45 },
    },
    // Varannan axel till vänster och höger, eftersom enheterna är så olika
    yaxis: sources.map((id, i) => ({
      seriesName: seriesName(id),
      opposite: i % 2 === 1,
      title: { text: kpiOptionById[id].unit },
      labels: { formatter: (value: number) => formatNumber(value, decimals(id) === 2 ? 1 : 0) },
    })),
    tooltip: {
      // Apex kraschar för staplar om shared är på utan intersect: false
      shared: true,
      intersect: false,
      y: {
        formatter: (value, opts) => {
          const id = sources[opts?.seriesIndex ?? 0];
          return `${formatNumber(value, decimals(id))} ${kpiOptionById[id].unit}`;
        },
      },
    },
    noData: { text: loading ? t("analysis.chart.loading") : t("analysis.chart.noData") },
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {t("analysis.chart.title")}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          {CHART_TYPES.map((type) => (
            <Button
              key={type}
              size="sm"
              variant={type === chartType ? "primary" : "outline"}
              onClick={() => setChartType(type)}
            >
              {t(`analysis.chart.types.${type}`)}
            </Button>
          ))}
          {sources.length > 0 && (
            <ChartExportMenu
              chartId={CHART_ID}
              title={t("analysis.chart.title")}
              subtitle={`${sources.map((id) => t(kpiOptionById[id].labelKey)).join(", ")} · ${formatMonth(from)} – ${formatMonth(to)}`}
              fileName={toFileName("analys", from, to)}
            />
          )}
        </div>
      </div>

      {sources.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
          {t("analysis.chart.noSources")}
        </p>
      ) : (
        <div className={loading ? "opacity-60" : ""}>
          <Chart key={chartType} options={options} series={series} type={chartType} height={400} />
        </div>
      )}
    </div>
  );
}
