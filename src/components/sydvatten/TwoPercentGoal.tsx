import { useEffect, useMemo, useState } from "react";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import { IoArrowDown, IoArrowUp } from "react-icons/io5";
import fetchAPI from "@/APIservices/APIClient";
import ComponentCard from "@/components/TailAdminComponents/common/ComponentCard";
import ChartExportMenu from "@/components/exportMenu/ChartExportMenu";
import { DELIVERY_COLOR, GOAL_COLOR, TREND_COLORS } from "@/utils/chart";
import { useTheme } from "@/context/ThemeContext";

const CHART_ID = "two-percent-goal";

type Props = {
  /** Året som motsvarar 0 %. Standard 2021 (finns det inte data används första året med data). */
  baseYear?: number;
  /** Målår. Standard 2040. */
  targetYear?: number;
  /** Årlig minskning, 0.02 = 2 %. */
  annualReduction?: number;
  /** Andel av total leverans som räknas med, 0.7 = 70 %. Resten bortses ifrån. */
  consumptionShare?: number;
};

type YearValue = { year: number; lpcd: number }; // liter per person och dygn

const f0 = new Intl.NumberFormat("sv-SE", { maximumFractionDigits: 0 });
const f1 = new Intl.NumberFormat("sv-SE", { maximumFractionDigits: 1 });
const signed = (n: number, d = 1) =>
  `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("sv-SE", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  })}`;

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysIn = (y: number) => (isLeap(y) ? 366 : 365);

/* ---------- data ---------- */

async function loadActual(share: number): Promise<YearValue[]> {
  const thisYear = new Date().getFullYear();
  const [flowRes, popRes] = await Promise.all([
    fetchAPI.getYearlySumLiters(2000, thisYear), // liter
    fetchAPI.getPopulation(),
  ]);

  // kommun -> år -> invånare
  const popByName = new Map<string, Map<number, number>>();
  for (const r of popRes.data) {
    const key = r.municipality.trim().toUpperCase();
    const years = popByName.get(key) ?? new Map<number, number>();
    years.set(Number(r.year), Number(r.population));
    popByName.set(key, years);
  }

  // Exakt år
  const popFor = (name: string, year: number): number | null => {
    const years = popByName.get(name);
    if (!years) return null;
    const exact = years.get(year);
    if (exact) return exact;
    let best: number | null = null;
    for (const y of years.keys()) if (y <= year && (best === null || y > best)) best = y;
    return best === null ? null : years.get(best) ?? null;
  };

  const liters = new Map<number, number>();
  const people = new Map<number, number>();
  for (const r of flowRes.data) {
    const year = Number(r.year);
    if (year >= thisYear) continue; // pågående år är inte komplett
    const total = Number(r.total_sum);
    if (!total || total <= 0) continue;
    const pop = popFor(r.municipality.trim().toUpperCase(), year);
    if (!pop) continue;
    liters.set(year, (liters.get(year) ?? 0) + total * share);
    people.set(year, (people.get(year) ?? 0) + pop);
  }

  return [...liters.keys()]
    .sort((a, b) => a - b)
    .map((year) => ({
      year,
      lpcd: liters.get(year)! / daysIn(year) / people.get(year)!,
    }));
}

/* ---------- komponent ---------- */

function Delta({ value, text }: { value: number; text: string }) {
  if (value === 0) return <span className="text-gray-500">{text}</span>;
  const down = value < 0; // under målet = bra
  const Icon = down ? IoArrowDown : IoArrowUp;
  return (
    <span
      className={`inline-flex items-center gap-1 font-medium ${
        down ? "text-green-600 dark:text-green-500" : "text-red-600 dark:text-red-500"
      }`}
    >
      <Icon className="size-4" />
      {text}
    </span>
  );
}

function Kpi({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-1 text-xl font-semibold text-gray-800 dark:text-white/90">{children}</p>
      {hint && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
    </div>
  );
}

export default function WaterReductionGoal({
  baseYear = 2022,
  targetYear = 2040,
  annualReduction = 0.02,
  consumptionShare = 0.7,
}: Props) {
  const { theme } = useTheme();
  const [actual, setActual] = useState<YearValue[]>([]);
  const [status, setStatus] = useState<"loading" | "done" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    loadActual(consumptionShare)
      .then((d) => {
        if (cancelled) return;
        setActual(d);
        setStatus("done");
      })
      .catch((e) => {
        console.error("WaterReductionGoal error:", e);
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [consumptionShare]);

  const model = useMemo(() => {
    if (!actual.length) return null;

    const base = actual.find((a) => a.year === baseYear) ?? actual[0];
    const years = actual.filter((a) => a.year >= base.year);
    const last = years[years.length - 1];
    const keep = 1 - annualReduction;
    const target = (y: number) => base.lpcd * Math.pow(keep, y - base.year);

    // Linjär trend
    let slope = 0;
    let trend: ((y: number) => number) | null = null;
    if (years.length >= 2) {
      const mx = years.reduce((s, a) => s + a.year, 0) / years.length;
      const my = years.reduce((s, a) => s + a.lpcd, 0) / years.length;
      const num = years.reduce((s, a) => s + (a.year - mx) * (a.lpcd - my), 0);
      const den = years.reduce((s, a) => s + (a.year - mx) ** 2, 0);
      slope = den ? num / den : 0;
      trend = (y) => my + slope * (y - mx);
    }

    const allYears: number[] = [];
    for (let y = base.year; y <= Math.max(targetYear, last.year); y++) allYears.push(y);

    const rows = years.map((a) => {
      const t = target(a.year);
      return {
        year: a.year,
        actual: a.lpcd,
        target: t,
        dev: a.lpcd - t,
        devPct: ((a.lpcd - t) / t) * 100,
        accActual: (a.lpcd / base.lpcd - 1) * 100,
        accTarget: (t / base.lpcd - 1) * 100,
      };
    });

    const n = last.year - base.year;
    const achieved = 1 - last.lpcd / base.lpcd;
    const wanted = 1 - Math.pow(keep, n);
    const progress = n > 0 && wanted > 0 ? (achieved / wanted) * 100 : null;

    return { base, last, allYears, rows, target, trend, slope, progress };
  }, [actual, baseYear, targetYear, annualReduction]);

  const options: ApexOptions = useMemo(
    () => ({
      colors: [DELIVERY_COLOR, GOAL_COLOR, TREND_COLORS[theme].trend],
      chart: { id: CHART_ID, fontFamily: "Outfit, sans-serif", type: "line", height: 320, toolbar: { show: false }, zoom: { enabled: false } },
      stroke: { width: [3, 2, 2], curve: "straight", dashArray: [0, 6, 3] },
      markers: { size: [4, 0, 0] },
      dataLabels: { enabled: false },
      xaxis: {
        type: "category",
        categories: model ? model.allYears.map(String) : [],
        tickAmount: 10,
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { style: { colors: "#6B7280" } },
      },
      yaxis: {
        title: { text: "Liter per person och dygn" },
        labels: {
          formatter: (v: number) => (typeof v === "number" && Number.isFinite(v) ? f0.format(v) : ""),
          style: { colors: ["#6B7280"] },
        },
      },
      legend: { show: true, position: "top", horizontalAlign: "left" },
      grid: { xaxis: { lines: { show: false } }, yaxis: { lines: { show: true } } },
      tooltip: {
        shared: true,
        y: { formatter: (v: number) => (typeof v === "number" ? `${f1.format(v)} l/person/dygn` : "") },
      },
      noData: { text: status === "loading" ? "Hämtar data..." : "Ingen data" },
    }),
    [model, status, theme],
  );

  const series = useMemo(() => {
    if (!model) return [];
    const byYear = new Map(model.rows.map((r) => [r.year, r.actual]));
    return [
      {
        name: "Faktisk utveckling",
        data: model.allYears.map((y) => (byYear.has(y) ? Number(byYear.get(y)!.toFixed(1)) : null)),
      },
      {
        name: `Mål (−${f0.format(annualReduction * 100)} % per år)`,
        data: model.allYears.map((y) => Number(model.target(y).toFixed(1))),
      },
      {
        name: "Trend",
        data: model.allYears.map((y) => (model.trend ? Number(model.trend(y).toFixed(1)) : null)),
      },
    ];
  }, [model, annualReduction]);

  const lastRow = model?.rows[model.rows.length - 1];

  return (
    <ComponentCard
      title="Utveckling mot tvåprocentsmålet"
      desc={`Uppföljning av Sydvattens mål att minska dricksvattenförbrukningen med i genomsnitt ${f0.format(
        annualReduction * 100,
      )} procent per år till ${targetYear}.`}
    >
      {status === "error" && (
        <p className="py-6 text-sm text-red-500">Kunde inte hämta data.</p>
      )}

      {status !== "error" && (
        <>
          {model && lastRow && (
            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-2">
              <Kpi label={`Förbrukning ${model.last.year}`} hint={`Basår ${model.base.year}: ${f0.format(model.base.lpcd)} l`}>
                {f0.format(model.last.lpcd)} l/person/dygn
              </Kpi>

              <Kpi label="Avvikelse från målet" hint={`Mål ${model.last.year}: ${f0.format(lastRow.target)} l`}>
                <Delta value={lastRow.dev} text={`${signed(lastRow.devPct)} %`} />
            </Kpi>
            </div>
          )}

          <div className="mb-3 flex justify-end">
            <ChartExportMenu
              chartId={CHART_ID}
              title="Utveckling mot tvåprocentsmålet"
              subtitle="Liter per person och dygn"
              fileName="tvaprocentsmalet"
            />
          </div>

          <Chart options={options} series={series} type="line" height={320} />

          <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            Räknat på {f0.format(consumptionShare * 100)} % av total leverans. Resten är bortsett från. 
          </p>
          <p className="mt-3 text-xs text-red-500 dark:text-red-500">
            Innehåller endast MOCKDATA, kan inte användas för att dra slutsatser om faktiskt utveckling. 
          </p>


          
          
        </>
      )}
    </ComponentCard>
  );
}