import { useEffect, useState } from "react";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import { useTranslation } from "react-i18next";
import fetchAPI from "@/APIservices/APIClient";
import type { MonthlyFlowSumRow, PopulationRow } from "@/types/api";
import { BASE_OPTIONS, DELIVERY_COLOR, GOAL_COLOR, TREND_COLORS } from "@/utils/chart";
import { useTheme } from "@/context/ThemeContext";
import {
  HOUSEHOLD_SHARE,
  deliveryPerInhabitant,
  forecastByAverageChange,
  formatNumber,
  linearTrend,
  populationFor,
} from "@/utils/production";
import ChartExportMenu from "@/components/exportMenu/ChartExportMenu";
import { toFileName } from "@/utils/chartExport";
import DescriptionModalButton from "../descriptionModal/DescriptionModalButton";
import { perInhabitantDescription } from "@/data/descriptionData";

interface FlowPerInhabitantChartProps {
  /** Kommunens namn som i databasen, t.ex. "Malmö" */
  municipality: string;
}

const FORECAST_YEARS = 3;
// Målet: 100 liter per invånare och dygn år 2040
const GOAL_YEAR = 2040;
const GOAL_LITERS = 100;

/** Vatten per invånare och dygn, ett värde per hela år, med trend och prognos. */
export default function FlowPerInhabitantChart({ municipality }: FlowPerInhabitantChartProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [result, setResult] = useState<{
    municipality: string;
    months: MonthlyFlowSumRow[];
    population: PopulationRow[];
    failed: boolean;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const thisMonth = new Date().toISOString().slice(0, 7);

    Promise.all([
      fetchAPI.getMunicipalityMonthlySum(municipality, "2000-01", thisMonth),
      fetchAPI.getPopulationByMunicipality(municipality),
    ])
      .then(([flow, population]) => {
        if (!cancelled) {
          setResult({ municipality, months: flow.data ?? [], population: population.data ?? [], failed: false });
        }
      })
      .catch((err) => {
        console.error("Flow per inhabitant API error:", err);
        if (!cancelled) setResult({ municipality, months: [], population: [], failed: true });
      });

    return () => {
      cancelled = true;
    };
  }, [municipality]);

  const current = result?.municipality === municipality ? result : null;

  // Summa per år, bara år där alla 12 månader finns
  const totals = new Map<number, { months: number; liters: number }>();
  for (const row of current?.months ?? []) {
    const year = Number(row.month.slice(0, 4));
    const total = totals.get(year) ?? { months: 0, liters: 0 };
    totals.set(year, { months: total.months + 1, liters: total.liters + Number(row.avg_sum) });
  }

  const population = current?.population ?? [];
  const rows = [...totals.entries()]
    .filter(([, total]) => total.months === 12)
    .sort(([a], [b]) => a - b)
    .map(([year, total]) => ({
      year,
      value: deliveryPerInhabitant(
        { municipality, year, total_pos: 0, total_neg: 0, total_sum: total.liters },
        population,
      ),
      populationYear: populationFor(population, municipality, year)?.year ?? null,
    }))
    .filter((row) => row.value !== null);

  const values = rows.map((row) => row.value as number);
  const first = rows[0];
  const latest = rows[rows.length - 1];
  const hasTrend = values.length > 1;

  const trend = hasTrend ? linearTrend(values) : null;
  const forecast = hasTrend ? forecastByAverageChange(values, FORECAST_YEARS) : null;
  const forecastYears = Array.from({ length: FORECAST_YEARS }, (_, i) => (latest?.year ?? 0) + 1 + i);
  const empty = forecastYears.map(() => null);

  // Avrundat till en decimal, + 0 så att -0 inte visas som "−0,0"
  const totalChange = hasTrend
    ? Number((((values[values.length - 1] - values[0]) / values[0]) * 100).toFixed(1)) + 0
    : 0;
  // Senaste befolkningen gäller även åren efter, t.ex. 2025 räknas med SCB 2024
  const estimated = rows.filter((row) => row.populationYear !== row.year);

  // Skillnad mot målet, positivt = över målet
  const goalDiff = latest ? (latest.value as number) - GOAL_LITERS : 0;

  // Y-axeln ska alltid räcka till mållinjen
  const allValues = [...values, ...(forecast?.forecast ?? []), GOAL_LITERS];
  const yMin = Math.floor((Math.min(...allValues) * 0.95) / 10) * 10;
  const yMax = Math.ceil((Math.max(...allValues) * 1.05) / 10) * 10;

  const chartId = `flow-per-inhabitant-${toFileName(municipality)}`;
  const subtitle = first && latest
    ? t("municipality.perInhabitant.subtitle", { municipality, from: first.year, to: latest.year })
    : municipality;

  const series = trend && forecast
    ? [
        { name: t("municipality.perInhabitant.actual"), data: [...values, ...empty] },
        {
          name: t("municipality.perInhabitant.trend"),
          data: [...values.map((_, i) => trend.intercept + trend.slope * i), ...empty],
        },
        {
          // Börjar på sista året så att linjerna hänger ihop
          name: t("municipality.perInhabitant.forecast"),
          data: [...values.map((value, i) => (i === values.length - 1 ? value : null)), ...forecast.forecast],
        },
      ]
    : [];

  const options: ApexOptions = {
    ...BASE_OPTIONS,
    chart: { ...BASE_OPTIONS.chart, id: chartId },
    colors: [DELIVERY_COLOR, TREND_COLORS[theme].trend, TREND_COLORS[theme].forecast],
    stroke: { width: [3, 2, 2], dashArray: [0, 3, 6] },
    markers: { size: [4, 0, 4] },
    xaxis: { categories: [...rows.map((row) => String(row.year)), ...forecastYears.map(String)] },
    yaxis: {
      min: yMin,
      max: yMax,
      title: { text: t("municipality.perInhabitant.unit") },
      labels: { formatter: (value) => formatNumber(value) },
    },
    tooltip: {
      y: { formatter: (value) => `${formatNumber(value, 1)} ${t("municipality.perInhabitant.unit")}` },
    },
    annotations: {
      yaxis: [
        {
          y: GOAL_LITERS,
          borderColor: GOAL_COLOR,
          strokeDashArray: 4,
          label: {
            text: t("municipality.perInhabitant.goalLine", { year: GOAL_YEAR, liters: GOAL_LITERS }),
            position: "left",
            textAnchor: "start",
            borderColor: GOAL_COLOR,
            style: { color: "#fff", background: GOAL_COLOR },
          },
        },
      ],
    },
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {t("municipality.perInhabitant.title")}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
        </div>
        {hasTrend && (
          <ChartExportMenu
            chartId={chartId}
            title={t("municipality.perInhabitant.title")}
            subtitle={subtitle}
            fileName={toFileName("vatten-per-invanare", municipality)}
          />
        )}
      </div>

      {latest && first && forecast && (
        <dl className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <dt className="text-sm text-gray-500 dark:text-gray-400">
              {t("municipality.perInhabitant.latest", { year: latest.year })}
            </dt>
            <dd className="text-2xl font-semibold text-gray-800 dark:text-white/90">
              {formatNumber(latest.value)} {t("municipality.perInhabitant.liters")}
            </dd>
            <dd className="text-theme-xs text-gray-500 dark:text-gray-400">
              {t("municipality.perInhabitant.perDay")}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500 dark:text-gray-400">
              {t("municipality.perInhabitant.changeSince", { year: first.year })}
            </dt>
            {/* Ingen grön/röd färg, mer vatten är inte självklart bra eller dåligt */}
            <dd className="text-2xl font-semibold text-gray-800 dark:text-white/90">
              {totalChange > 0 ? "+" : ""}
              {formatNumber(totalChange, 1)} %
            </dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500 dark:text-gray-400">
              {t("municipality.perInhabitant.forecastFor", { year: forecastYears[FORECAST_YEARS - 1] })}
            </dt>
            <dd className="text-2xl font-semibold text-gray-800 dark:text-white/90">
              {formatNumber(forecast.forecast[FORECAST_YEARS - 1])} {t("municipality.perInhabitant.liters")}
            </dd>
            <dd className="text-theme-xs text-gray-500 dark:text-gray-400">
              {t("municipality.perInhabitant.forecastNote", {
                percent: formatNumber(forecast.averageChangePercent, 1),
              })}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500 dark:text-gray-400">
              {t("municipality.perInhabitant.goalFor", { year: GOAL_YEAR })}
            </dt>
            <dd className="text-2xl font-semibold text-gray-800 dark:text-white/90">
              {GOAL_LITERS} {t("municipality.perInhabitant.liters")}
            </dd>
            <dd className="text-theme-xs text-gray-500 dark:text-gray-400">
              {goalDiff > 0
                ? t("municipality.perInhabitant.aboveGoal", { liters: formatNumber(goalDiff) })
                : t("municipality.perInhabitant.belowGoal", { liters: formatNumber(-goalDiff) })}
            </dd>
          </div>
        </dl>
      )}

      {current?.failed ? (
        <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
          {t("municipality.perInhabitant.error")}
        </p>
      ) : !current ? (
        <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
          {t("municipality.perInhabitant.loading")}
        </p>
      ) : !hasTrend ? (
        <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
          {t("municipality.perInhabitant.tooFewYears")}
        </p>
      ) : (
        <Chart options={options} series={series} type="line" height={300} />
      )}

      <p className="mt-3 text-xs text-red-500 dark:text-red-500">
        {t("municipality.perInhabitant.householdNote", { percent: Math.round(HOUSEHOLD_SHARE * 100) })}
      </p>
      {estimated.length > 0 && (
        <p className="mt-3 text-xs text-red-500 dark:text-red-500">
          {t("municipality.perInhabitant.estimated", {
            years: estimated.map((row) => row.year).join(", "),
            populationYear: estimated[0].populationYear,
          })}
        </p>
      )}

      <DescriptionModalButton data={perInhabitantDescription} />
    </div>
  );
}
