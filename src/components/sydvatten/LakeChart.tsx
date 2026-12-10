import { useMemo, useState } from "react";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import DateRangePicker, { type DateRangeValue } from "@/components/sydvatten/DateRangePicker"; // justera sökvägen
import DescriptionModalButton from "../descriptionModal/DescriptionModalButton";
import { lakeDataDescription } from "@/data/descriptionData";
import { Waves, History } from "lucide-react";
import ChartExportMenu from "@/components/exportMenu/ChartExportMenu";
import { formatPeriod, toFileName } from "@/utils/chartExport";
import { isoDate } from "@/hooks/useLatestPowerDate";
/* ---------- typer ---------- */

export interface ChartPoint {
  x: number; // tid i millisekunder
  y: number;
}

export interface LakeSeries {
  name: string;
  type: "line" | "area" | "bar";
  data: ChartPoint[];
  color?: string;
  axis?: "left" | "right" | "temperature"; // standard: left
}

export interface HistoryRow {
  label: string;        // t.ex. "2025"
  color: string;        // årets färg
  series: LakeSeries[]; // samma serier som huvuddiagrammet, för det året
}

// Perioden är Date-objekt
export type { DateRangeValue };

interface LakeChartProps {
  title?: string;                       // standard "Vattennivåer"
  subtitle?: string;                    // t.ex. "Bolmen"
  series: LakeSeries[];                 // huvuddiagrammet
  history?: HistoryRow[];               // historikraderna (tom/utelämnad = ingen historik)
  range: DateRangeValue;                // vald period (Date-objekt)
  onRangeChange: (r: DateRangeValue) => void;
  minDate?: Date;                       // första dagen som har data
  maxDate?: Date;                       // sista dagen som har data
  leftLabel?: string;
  rightLabel?: string;
  leftMin?: number;
  rightMin?: number;
  loading?: boolean;
  error?: string | null;
}

/* ---------- reglage ---------- */

function Switch({ checked, onChange, label }: {
  checked: boolean; onChange: (v: boolean) => void; label: string;
}) {
  return (
    <button type="button" role="switch" aria-checked={checked}
            onClick={() => onChange(!checked)}
            className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
      <span className={`relative h-7 w-12 rounded-full transition-colors ${checked ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
      </span>
      {label}
    </button>
  );
}

/* ---------- själva diagrammet (internt) ---------- */

type YAxis = Extract<NonNullable<ApexOptions["yaxis"]>, unknown[]>[number];
const DEFAULT_COLORS = ["#2563EB", "#93C5FD", "#F97316", "#10B981", "#8B5CF6"];

function ChartCore({
  chartId, series, compact = false, leftLabel, rightLabel, leftMin, rightMin,
  height, legend, dateFormat,
}: {
  chartId?: string; series: LakeSeries[]; compact?: boolean;
  leftLabel?: string; rightLabel?: string; leftMin?: number; rightMin?: number;
  height?: number; legend?: boolean; dateFormat?: string;
}) {
  const apexSeries = useMemo(
    () => series.map((s) => ({
      name: s.name,
      type: s.type === "bar" ? "column" : s.type, // Apex kallar staplar "column"
      data: s.data,
    })),
    [series]
  );

  const options: ApexOptions = useMemo(() => {
    const axisOf = (s: LakeSeries) => s.axis ?? "left";
    const firstLeft = series.find((s) => axisOf(s) === "left")?.name;
    const firstRight = series.find((s) => axisOf(s) === "right")?.name;
    const firstTemperature = series.find((s) => axisOf(s) === "temperature")?.name;

    // Första serien på varje axel äger axeln, övriga delar den
    const yaxis: YAxis[] = series.map((s) => {
      const isRight = axisOf(s) === "right";
      const isTemperature = axisOf(s) === "temperature";
      const owner = isTemperature ? firstTemperature : isRight ? firstRight : firstLeft;
      const isOwner = owner === s.name;
      const min = isTemperature ? undefined : isRight ? rightMin : leftMin;
      const titleText = isTemperature ? "Temperatur (°C)" : isRight ? rightLabel : leftLabel;

      // Lägg bara med nycklar som har ett värde: Apex kan krascha på `undefined`
      const axis: YAxis = {
        opposite: isRight || isTemperature,
        show: isOwner,
        labels: {
          // Apex kan anropa formatteraren med något som inte är ett tal
          formatter: (v: number) =>
            typeof v === "number" && Number.isFinite(v) ? v.toFixed(isRight ? 0 : 1) : "",
          style: { colors: ["#6B7280"] },
        },
      };
      if (owner) axis.seriesName = owner;
      if (min !== undefined) axis.min = min;
      if (!compact && isOwner && titleText) axis.title = { text: titleText };
      return axis;
    });

    return {
      colors: series.map((s, i) => s.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]),
      chart: {
        ...(chartId ? { id: chartId } : {}),
        fontFamily: "Outfit, sans-serif",
        toolbar: { show: false },
        zoom: { enabled: false },
        animations: { enabled: !compact },
      },
      legend: { show: legend ?? !compact, position: "top", horizontalAlign: "left" },
      stroke: { curve: "smooth", width: series.map((s) => (s.type === "bar" ? 0 : 2)) },
      fill: {
        type: series.map((s) => (s.type === "area" ? "gradient" : "solid")),
        opacity: series.map((s) => (s.type === "bar" ? 0.45 : 1)),
        gradient: { opacityFrom: 0.18, opacityTo: 0 },
      },
      plotOptions: { bar: { columnWidth: "55%", borderRadius: 2 } },
      markers: { size: 0, hover: { size: compact ? 0 : 5 } },
      dataLabels: { enabled: false },
      grid: {
        xaxis: { lines: { show: false } },
        yaxis: { lines: { show: true } },
        ...(compact ? { padding: { top: 0, bottom: 0 } } : {}),
      },
      xaxis: {
        type: "datetime",
        labels: { format: "d MMM", datetimeUTC: false, style: { colors: "#6B7280" } },
        axisBorder: { show: false },
        axisTicks: { show: false },
        tooltip: { enabled: false },
      },
      yaxis,
      tooltip: {
        shared: true,
        intersect: false,
        // Egen tooltip: samlar alla serier för samma dag i en och samma ruta,
        // oavsett om serierna har olika tidsstämplar eller diagramtyper
        custom: ({ seriesIndex, dataPointIndex, w }) => {
          const hoveredX: number | undefined =
            w.globals.seriesX?.[seriesIndex]?.[dataPointIndex] ??
            w.globals.seriesX?.[0]?.[dataPointIndex];
          if (hoveredX === undefined) return "";

          const dayKey = (ms: number) => new Date(ms).toDateString();
          const day = dayKey(hoveredX);
          const withYear = (dateFormat ?? "d MMM yyyy").includes("yyyy");
          const title = new Date(hoveredX).toLocaleDateString("sv-SE", {
            day: "numeric",
            month: "short",
            ...(withYear ? { year: "numeric" } : {}),
          });

          const rows = series
            .map((s, i) => {
              // Närmaste punkt samma dag (om det finns flera per dag)
              let best: ChartPoint | undefined;
              for (const p of s.data) {
                if (dayKey(p.x) !== day) continue;
                if (!best || Math.abs(p.x - hoveredX) < Math.abs(best.x - hoveredX)) best = p;
              }
              if (!best || !Number.isFinite(best.y)) return "";
              const color = s.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length];
              const value = best.y.toLocaleString("sv-SE", { maximumFractionDigits: 2 });
              return `
                <div class="apexcharts-tooltip-series-group apexcharts-active" style="display:flex;order:${i}">
                  <span class="apexcharts-tooltip-marker" style="background-color:${color}"></span>
                  <div class="apexcharts-tooltip-text">
                    <div class="apexcharts-tooltip-y-group">
                      <span class="apexcharts-tooltip-text-y-label">${s.name}: </span>
                      <span class="apexcharts-tooltip-text-y-value">${value}</span>
                    </div>
                  </div>
                </div>`;
            })
            .join("");

          return `<div class="apexcharts-tooltip-title">${title}</div>${rows}`;
        },
      },
      noData: { text: "Ingen data för perioden" },
    };
  }, [chartId, series, compact, leftLabel, rightLabel, leftMin, rightMin, legend, dateFormat]);

  return (
    <Chart
      options={options}
      series={apexSeries}
      type="line"
      height={height ?? (compact ? 130 : 320)}
    />
  );
}

/* ---------- huvudkomponenten ---------- */

export default function LakeChart({
  title = "Översikt", subtitle, series, history = [],
  range, onRangeChange, minDate, maxDate, leftLabel, rightLabel, leftMin, rightMin, loading, error,
}: LakeChartProps) {
  const [showHistory, setShowHistory] = useState(false);

  const card = "rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]";
  const name = subtitle ?? title;
  const chartId = `lake-${toFileName(name)}`;

  // Historiken grupperas per serie (temperatur, vattennivå, nederbörd),
  // med en linje per år i årets färg
  const historyCharts = useMemo(() => {
    const baseYear = range.from.getFullYear();
    const wraps = range.to.getFullYear() > baseYear; // perioden går över nyår

    // Flytta en tidpunkt till referensåret så att alla år hamnar ovanpå varandra
    const align = (ms: number) => {
      const d = new Date(ms);
      const afterStart =
        d.getMonth() > range.from.getMonth() ||
        (d.getMonth() === range.from.getMonth() && d.getDate() >= range.from.getDate());
      const year = baseYear + (wraps && !afterStart ? 1 : 0);
      return new Date(year, d.getMonth(), d.getDate(), d.getHours()).getTime();
    };

    const byName = new Map<string, { axis: LakeSeries["axis"]; series: LakeSeries[] }>();
    for (const row of history) {
      for (const s of row.series) {
        const entry = byName.get(s.name) ?? { axis: s.axis ?? "left", series: [] };
        entry.series.push({
          name: row.label,   // legend/tooltip visar året
          type: s.type,
          axis: s.axis,
          color: row.color,  // årets färg
          data: s.data.map((p) => ({ x: align(p.x), y: p.y })),
        });
        byName.set(s.name, entry);
      }
    }

    // Ordning: temperatur, vattennivå (vänster), nederbörd (höger)
    const rank = (a: LakeSeries["axis"]) => (a === "temperature" ? 0 : a === "right" ? 2 : 1);
    return [...byName.entries()]
      .map(([chartTitle, v]) => ({ title: chartTitle, ...v }))
      .sort((a, b) => rank(a.axis) - rank(b.axis));
  }, [history, range]);

  return (
    <div className="space-y-5">
      {/* ===== Huvudkort ===== */}
      <section className={`${card} p-5 sm:p-6`}>
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/15">
              <Waves/>
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white/90">{subtitle}</h3>
              {subtitle && <p className="text-base text-gray-500 dark:text-gray-400">Översikt</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <DateRangePicker value={range} onChange={onRangeChange}
                             minDate={minDate} maxDate={maxDate} />
            {history.length > 0 && (
              <Switch checked={showHistory} onChange={setShowHistory} label="Visa historik" />
            )}
            <ChartExportMenu
              chartId={chartId}
              title={`${title} – ${name}`}
              subtitle={formatPeriod(range.from, range.to)}
              fileName={toFileName(name, isoDate(range.from), isoDate(range.to))}
            />
          </div>
        </header>

        {error && <p className="mb-3 text-sm text-red-600">Kunde inte hämta data: {error}</p>}

        <div className={` border-gray-200 p-3 transition-opacity dark:border-gray-800 ${loading ? "opacity-60" : ""}`}>
          <div className="max-w-full overflow-x-auto">
            <div className="min-w-160 2xl:min-w-full">
              <ChartCore chartId={chartId} series={series} leftLabel={leftLabel} rightLabel={rightLabel}
                         leftMin={leftMin} rightMin={rightMin} />
            </div>
          </div>
          <div className="mt-3 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between"> 
            <div>
            <p className="mt-3 text-xs text-red-500 dark:text-red-500">
              * Innehåller fullständig data fram till och med 2026-09-30. <br/>
              * Meter över havet är ett dåligt riktmärke för Sydvatten (borde relatera till en fast nivå baserat på vattennivåmärke). <br/>
             * Nederbörd innehåller endast data från 2026-08-19 till 2026-12-06.
            </p>
            </div>
            <DescriptionModalButton data={lakeDataDescription}/>
            
          </div>
            
          
        </div>

      </section>

      {/* ===== Historik ===== */}
      {showHistory && history.length > 0 && (
        <section className={`${card} p-5 sm:p-6`}>
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-3 text-xl font-semibold text-gray-900 dark:text-white/90">
              <History/> Historik - vald period – Senaste {history.length} åren
            </h3>
            <ul className="flex flex-wrap items-center gap-4 text-sm text-gray-700 dark:text-gray-300">
              {history.map((h) => (
                <li key={h.label} className="flex items-center gap-2">
                  <span className="inline-block h-3 w-3 rounded-full" style={{ background: h.color }} />
                  {h.label}
                </li>
              ))}
            </ul>
          </header>

          <div className="space-y-3">
            {historyCharts.map((c) => (
              <div key={c.title} className="rounded-xl border border-gray-200 px-3 pb-1 pt-2 dark:border-gray-800">
                <div className="text-lg font-semibold text-gray-900 dark:text-white/90">{c.title}</div>
                <ChartCore
                  series={c.series}
                  height={200}
                  legend={false}
                  dateFormat="d MMM"
                  leftLabel={leftLabel}
                  rightLabel={rightLabel}
                  leftMin={leftMin}
                  rightMin={rightMin}
                />
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}