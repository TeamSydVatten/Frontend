import { useEffect, useState } from "react";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import { useTranslation } from "react-i18next";
import Button from "@/components/ui/button/Button";
import { BASE_OPTIONS } from "@/utils/chart";
import { formatMonth, formatNumber } from "@/utils/production";
import { fetchMonthly, monthsBetween } from "./analysisData";
import { kpiOptionById, placeName, sourceKey } from "./kpiOptions";
import type { AnalysisSelection, AnalysisSource, KpiId, MonthlyValues } from "@/types/analysis";
import ChartExportMenu from "@/components/exportMenu/ChartExportMenu";
import { toFileName } from "@/utils/chartExport";

const CHART_ID = "analysis-chart";

// En färg per ruta, så två sjöar med samma källa inte får samma färg
const COLORS = ["#465fff", "#f79009", "#36bffa", "#7a5af8", "#12b76a"];

type ChartType = "line" | "bar" | "area";
const CHART_TYPES: ChartType[] = ["line", "bar", "area"];

export default function AnalysisChart({ selection }: { selection: AnalysisSelection }) {
  const { t } = useTranslation();
  const [chartType, setChartType] = useState<ChartType>("line");
  const [result, setResult] = useState<{ key: string; data: Record<string, MonthlyValues> } | null>(null);

  // Rutans nummer behövs för färgen, även om rutan före är tom
  const slots = selection.sources.flatMap((source, slot) => (source ? [{ source, slot }] : []));
  const sources = slots.map(({ source }) => source);
  const sourcesKey = sources.map(sourceKey).join(",");
  // Varje källa en gång, i den ordning de är valda
  const kpis = [...new Set(sources.map((source) => source.kpi))];
  const { from, to } = selection.period;
  const key = `${sourcesKey}|${from}|${to}`;

  useEffect(() => {
    let cancelled = false;
    const keys = sourcesKey ? sourcesKey.split(",") : [];

    // Saknas data för en källa visas den bara tom, resten av diagrammet funkar ändå
    Promise.all(
      keys.map((key) => {
        const [kpi, place] = key.split(":");
        return fetchMonthly({ kpi: kpi as KpiId, place }, from, to).catch((err) => {
          console.error(`Kunde inte hämta ${key}:`, err);
          return {};
        });
      }),
    ).then((values) => {
      if (cancelled) return;
      const data: Record<string, MonthlyValues> = {};
      keys.forEach((key, i) => (data[key] = values[i]));
      setResult({ key: `${sourcesKey}|${from}|${to}`, data });
    });

    return () => {
      cancelled = true;
    };
  }, [sourcesKey, from, to]);

  const loading = result?.key !== key;
  const data = result?.data ?? {};
  const months = monthsBetween(from, to);

  const label = (source: AnalysisSource) =>
    `${t(kpiOptionById[source.kpi].labelKey)}, ${placeName(t, source.kpi, source.place)}`;
  const seriesName = (source: AnalysisSource) => `${label(source)} (${kpiOptionById[source.kpi].unit})`;
  // Vattennivån ändras bara några cm, så den behöver decimaler
  const decimals = (id: KpiId) => (id === "waterLevel" ? 2 : 0);

  const series = sources.map((source) => ({
    name: seriesName(source),
    data: months.map((month) => data[sourceKey(source)]?.[month] ?? null),
  }));

  const options: ApexOptions = {
    ...BASE_OPTIONS,
    chart: { ...BASE_OPTIONS.chart, id: CHART_ID },
    colors: slots.map(({ slot }) => COLORS[slot]),
    stroke: { curve: "smooth", width: chartType === "bar" ? 0 : 2 },
    fill: chartType === "area" ? { type: "gradient", gradient: { opacityFrom: 0.4, opacityTo: 0 } } : { opacity: 1 },
    xaxis: {
      categories: months.map(formatMonth),
      tickAmount: 12,
      labels: { rotate: -45 },
    },
    // En axel per källa, så t.ex. två elförbrukningar delar axel och går att jämföra.
    // Varannan axel till vänster och höger, eftersom enheterna är så olika.
    yaxis: kpis.map((kpi, i) => ({
      seriesName: sources.filter((source) => source.kpi === kpi).map(seriesName),
      opposite: i % 2 === 1,
      // Staplar ska börja på 0, annars ser små skillnader jättestora ut
      min: chartType === "bar" ? 0 : undefined,
      title: { text: kpiOptionById[kpi].unit },
      labels: { formatter: (value: number) => formatNumber(value, decimals(kpi) === 2 ? 1 : 0) },
    })),
    tooltip: {
      // Apex kraschar för staplar om shared är på utan intersect: false
      shared: true,
      intersect: false,
      y: {
        formatter: (value, opts) => {
          const { kpi } = sources[opts?.seriesIndex ?? 0];
          return `${formatNumber(value, decimals(kpi))} ${kpiOptionById[kpi].unit}`;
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
              subtitle={`${sources.map(label).join(" / ")} · ${formatMonth(from)} – ${formatMonth(to)}`}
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
