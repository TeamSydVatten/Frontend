import { useEffect, useMemo, useState } from "react";
import fetchAPI from "@/APIservices/APIClient";
import LakeChart from "@/components/sydvatten/LakeChart";
import { waterConsumptionDescription } from "@/data/descriptionData";
import type { ChartPoint, HistoryRow, LakeSeries } from "@/types/lake";
import { PLANT_COLORS } from "@/utils/chart";

const GRAY = "#98a2b3";
const HISTORY_YEARS = 5;
const COLOR = PLANT_COLORS.Vombverket;

type View = "daily" | "monthly" | "yearly";

interface DateRangeValue {
  from: Date;
  to: Date;
}

const VIEWS: { key: View; label: string }[] = [
  { key: "daily", label: "Dag" },
  { key: "monthly", label: "Månad" },
  { key: "yearly", label: "År" },
];

const DEFAULT_RANGE: DateRangeValue = {
  from: new Date(2025, 0, 1),
  to: new Date(2025, 11, 31),
};

interface FlowRow {
  date: string; // YYYY-MM-DD
  volume: number; // m³
}

type SumRow = {
  date?: string;
  month?: string;
  year?: number;
  total_sum?: number;
  avg_sum?: number;
};

/* ---------- Hjälpfunktioner (flytta gärna till utils) ---------- */

// Tål "2025", "2025-03" och "2025-03-01".
const normalizeDate = (s: string) => {
  const d = s.slice(0, 10);
  if (d.length === 4) return `${d}-01-01`;
  if (d.length === 7) return `${d}-01`;
  return d;
};

const dayX = (s: string) => {
  const [y, m, d] = normalizeDate(s).split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
};

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const shiftYears = (d: Date, n: number) =>
  new Date(d.getFullYear() - n, d.getMonth(), d.getDate());

const formatNumber = (value: number, decimals = 2) =>
  value.toLocaleString("sv-SE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

// Miljoner m³ för stora volymer, annars m³.
const formatVolume = (m3: number) =>
  m3 >= 1_000_000
    ? { value: formatNumber(m3 / 1_000_000, 2), unit: "miljoner m³" }
    : { value: formatNumber(m3, 0), unit: "m³" };

/* ---------- API ---------- */

async function fetchFlow(
  view: View,
  municipality: string,
  from: string, // YYYY-MM-DD
  to: string
): Promise<FlowRow[]> {
  // Dag och månad kommer i liter, årsvyn är redan konverterad till m³.
  if (view === "daily") {
    const res = await fetchAPI.getMunicipalityDailySum(municipality, from, to);
    return (res.data as SumRow[]).map((r) => ({
        date: normalizeDate(r.date!),
        volume: Number(r.avg_sum) / 1000, // liter -> m³
    }));
    }

  if (view === "monthly") {
    const res = await fetchAPI.getMunicipalityMonthlySum(
      municipality,
      from.slice(0, 7),
      to.slice(0, 7)
    );
    return (res.data as SumRow[]).map((r) => ({
      date: normalizeDate(r.month!),
      volume: Number(r.avg_sum) / 1000, // liter -> m³
    }));
  }

  // Årsvy: ett anrop för alla kommuner, så vi filtrerar på vald kommun.
  const res = await fetchAPI.getYearlySum(
    Number(from.slice(0, 4)),
    Number(to.slice(0, 4))
  );
  return (res.data as unknown as (SumRow & { municipality: string })[])
  .filter(
    (r) =>
      r.municipality.toLocaleUpperCase("sv-SE") ===
      municipality.toLocaleUpperCase("sv-SE")
  )
  .map((r) => ({
    date: `${r.year}-01-01`,
    volume: Number(r.total_sum),
  }));
}

/* ---------- Beräkningar ---------- */

const inRange = (rows: FlowRow[], from: Date, to: Date) =>
  rows.filter(
    (r) => dayX(r.date) >= startOfDay(from) && dayX(r.date) <= startOfDay(to)
  );

const sumVolume = (rows: FlowRow[], from: Date, to: Date) =>
  inRange(rows, from, to).reduce((sum, r) => sum + r.volume, 0);

function buildSeries(
  rows: FlowRow[],
  from: Date,
  to: Date,
  name: string,
  type: LakeSeries["type"],
  scale: number,
  unit: string
): LakeSeries[] {
  const points: ChartPoint[] = inRange(rows, from, to)
    .map((r) => ({ x: dayX(r.date), y: r.volume / scale }))
    .sort((a, b) => a.x - b.x);

  return [{ name, type, color: COLOR, unit, data: points }];
}

/* ---------- KPI ---------- */

function Metric({
  title,
  value,
  unit,
  description,
  badge,
}: {
  title: string;
  value: string;
  unit: string;
  description: string;
  badge?: { text: string; tone: "up" | "down" | "neutral" };
}) {
  const tones = {
    up: "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    down: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    neutral: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-transparent">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        {badge && (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${tones[badge.tone]}`}
          >
            {badge.text}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-semibold text-gray-900 dark:text-white">
          {value}
        </span>
        <span className="text-sm text-gray-500">{unit}</span>
      </div>

      <p className="mt-2 text-xs text-gray-500">{description}</p>
    </div>
  );
}

/* ---------- Huvudkomponent ---------- */

export default function WaterConsumptionChart({
  municipality,
}: {
  municipality: string;
}) {
  const [view, setView] = useState<View>("daily");
  const [range, setRange] = useState<DateRangeValue>(DEFAULT_RANGE);
  const [data, setData] = useState<FlowRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Diagramtyp, skala och enhet beror på vald vy.
  const seriesType: LakeSeries["type"] = view === "daily" ? "line" : "bar";
  const scale = view === "daily" ? 1 : 1_000_000;
  const unit = view === "daily" ? "m³" : "milj. m³";

  // Hämtar fem års data så att historik och jämförelse med föregående år fungerar.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      setData([]);

      try {
        const rows = await fetchFlow(
          view,
          municipality,
          toISODate(shiftYears(range.from, HISTORY_YEARS - 1)),
          toISODate(range.to)
        );
        if (!cancelled) setData(rows);
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Kunde inte hämta vattendata."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [view, municipality, range]);

  const total = useMemo(
    () => sumVolume(data, range.from, range.to),
    [data, range]
  );

  const previousTotal = useMemo(
    () => sumVolume(data, shiftYears(range.from, 1), shiftYears(range.to, 1)),
    [data, range]
  );

  const hasPrevious = previousTotal > 0;
  const difference = hasPrevious
    ? ((total - previousTotal) / previousTotal) * 100
    : 0;

  // Årsvyn visar hela det hämtade spannet (fem år), övriga vyer valt intervall.
  const series = useMemo(() => {
    const from =
      view === "yearly" ? shiftYears(range.from, HISTORY_YEARS - 1) : range.from;
    return buildSeries(
      data,
      from,
      range.to,
      municipality,
      seriesType,
      scale,
      unit
    );
  }, [data, range, view, municipality, seriesType, scale, unit]);

  // Historik ger bara mening för dag- och månadsvy.
  const history: HistoryRow[] = useMemo(() => {
    if (view === "yearly") return [];
    return Array.from({ length: HISTORY_YEARS }, (_, n) => {
      const from = shiftYears(range.from, n);
      const to = shiftYears(range.to, n);
      return {
        label: String(from.getFullYear()),
        color: n === 0 ? COLOR : GRAY,
        series: buildSeries(
          data,
          from,
          to,
          municipality,
          seriesType,
          scale,
          unit
        ),
      };
    });
  }, [data, range, view, municipality, seriesType, scale, unit]);

  const totalFmt = formatVolume(total);
  const previousFmt = formatVolume(previousTotal);

  return (
    <div className="space-y-6">
      {/* KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Metric
          title="Total vattenvolym"
          value={totalFmt.value}
          unit={totalFmt.unit}
          description="Summerad förbrukning under vald period"
        />

        <Metric
          title="Jämfört med föregående år"
          value={hasPrevious ? previousFmt.value : "–"}
          unit={hasPrevious ? previousFmt.unit : ""}
          description={
            hasPrevious
              ? "Samma period föregående år"
              : "Ingen jämförbar data från föregående år"
          }
          badge={
            hasPrevious
              ? {
                  text: `${difference > 0 ? "+" : ""}${formatNumber(difference, 1)} %`,
                  tone:
                    difference > 0 ? "up" : difference < 0 ? "down" : "neutral",
                }
              : undefined
          }
        />
      </div>

      {/* Diagram */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <p className="mt-3 text-xs text-red-500 dark:text-red-500">
            Innehåller endast MOCKDATA, kan inte användas för att dra slutsatser om faktiskt utveckling.
        </p>

          <div
            role="group"
            aria-label="Välj upplösning"
            className="inline-flex rounded-lg border border-gray-300 p-0.5 dark:border-gray-700"
          >
            {VIEWS.map((v) => (
              <button
                key={v.key}
                type="button"
                onClick={() => setView(v.key)}
                aria-pressed={view === v.key}
                className={`rounded-md px-3 py-1 text-sm transition ${
                  view === v.key
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-gray-500">
            Hämtar vattendata...
          </div>
        ) : (
          <LakeChart
            subtitle="Vattenförbrukning"
            range={range}
            onRangeChange={setRange}
            error={error}
            leftLabel={`Vattenförbrukning (${unit})`}
            rightLabel={`Vattenförbrukning (${unit})`}
            series={series}
            history={history}
            description={waterConsumptionDescription}
          />
        )}
      </div>
      
    </div>
  );
}