import { useLayoutEffect, useMemo, useState } from "react";
import { fiveYearAverage } from "@/utils/lakeAverage";import fetchAPI from "@/APIservices/APIClient";
import LakeChart from "@/components/sydvatten/LakeChart";
import type { DateRangeValue } from "@/types/dateRange";
import type { ChartPoint, HistoryRow, LakeSeries } from "@/types/lake";
import { PRECIPITATION_COLOR, TEMPERATURE_COLOR } from "@/utils/chart";
import { TEMPERATURE_STATIONS } from "@/utils/tempStations";
import LakeInsights from "./LakeInsights";

type Props = {
  enableAverages?: boolean; // om femårsmedel ska visas
  lake: string;   // namn i API:t, t.ex. "vomb"
  title: string;  // visas i kortet, t.ex. "Vomb"
  color: string;  // sjöns färg, t.ex. LAKE_COLORS.vomb
  defaultRange?: DateRangeValue;
  target? : number; //värde att sätta som målvärde i grafen
  compact?: boolean; // om kortet ska vara kompakt (utan insikter)
};

// TILLFÄLLIGT: period där det finns data för alla tre serierna
const TEMP_RANGE: DateRangeValue = {
  from: new Date(2026, 8, 1),   // 1 september (månad 8 = september, räknas från 0)
  to: new Date(2026, 8, 30),    // 30 september
};

const GRAY = "#98a2b3";
const HISTORY_YEARS = 5;
const STATIONS: Partial<Record<string, { id: string; name: string }>> = {
  vomb: TEMPERATURE_STATIONS.vomb,
  ring: TEMPERATURE_STATIONS.ringsjon,
  bolmen: TEMPERATURE_STATIONS.bolmen,
};

/* ---------- hjälpfunktioner ---------- */

// "2026-09-29" och "2026-09-29T00:00:00+02:00" -> samma x (lokal midnatt)
const dayX = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
};

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

// Flera värden samma dag -> ett: summa eller medel
function perDay(rows: { t: string; v: number }[], how: "sum" | "avg"): ChartPoint[] {
  const days = new Map<number, { sum: number; n: number }>();
  for (const { t, v } of rows) {
    if (!Number.isFinite(v)) continue; 
    const x = dayX(t);
    const e = days.get(x) ?? { sum: 0, n: 0 };
    e.sum += v;
    e.n += 1;
    days.set(x, e);
  }
  return [...days.entries()]
    .map(([x, e]) => ({ x, y: how === "sum" ? e.sum : e.sum / e.n }))
    .sort((a, b) => a.x - b.x);
}

// Hela dagar, inklusive slutdagen
const inRange = (pts: ChartPoint[], from: Date, to: Date) =>
  pts.filter((p) => p.x >= startOfDay(from) && p.x <= startOfDay(to));

// Samma datum, n år tillbaka
const shiftYears = (d: Date, n: number) =>
  new Date(d.getFullYear() - n, d.getMonth(), d.getDate());

const buildSeries = (
  level: ChartPoint[],
  precip: ChartPoint[],
  temperature: ChartPoint[], 
  from: Date,
  to: Date,
  waterColor: string,
): LakeSeries[] => [
  { name: "Vattennivå", type: "area", color: waterColor, unit: "m", data: inRange(level, from, to) },
  { name: "Nederbörd", type: "bar", color: PRECIPITATION_COLOR, axis: "right", unit: "mm", data: inRange(precip, from, to) },
  { name: "Temperatur", type: "line", color: TEMPERATURE_COLOR, axis: "temperature", unit: "°C", data: inRange(temperature, from, to) },
];

/* ---------- komponenten ---------- */

export default function LakeCard({ lake, title, color, compact, enableAverages}: Props) {
  const [level, setLevel] = useState<ChartPoint[]>([]);
  const [precip, setPrecip] = useState<ChartPoint[]>([]);
  const [temperature, setTemperature] = useState<ChartPoint[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<DateRangeValue>(TEMP_RANGE);
  const station = STATIONS[lake];

  // Hämta om när sjön byts
  useLayoutEffect(() => {
    let cancelled = false;
    setError(null);
    setLevel([]);
    setPrecip([]);
    setTemperature([]);

    fetchAPI
      .getLakeLevel(lake)
      .then((res) => {
        if (cancelled) return;
        setLevel(perDay(res.data.map((r) => ({ t: r.date, v: r.water_level })), "avg"));
      })
      .catch((e) => !cancelled && setError(e.message));

    fetchAPI
      .getPrecipitation(lake)
      .then((res) => {
        if (cancelled) return;
        setPrecip(perDay(res.data.map((r) => ({ t: r.timestamp, v: r.precipitation })), "sum"));
      })
      .catch((e) => !cancelled && setError(e.message));

    if (station) {
    const fromDate = "2000-01-01";
    const toDate = new Date().toLocaleDateString("sv-SE");

      fetchAPI
        .getTemperatureDailyAvg(station.id, fromDate, toDate)
        .then((res) => {
          if (cancelled) return;

          const rows: { t: string; v: number }[] = [];

          for (const r of res.data) {
            if (typeof r.temp_mean_c === "number" && Number.isFinite(r.temp_mean_c)) {
              rows.push({ t: r.measured_on, v: r.temp_mean_c,});
            }
          }
        setTemperature(perDay(rows, "avg"));
      })
      .catch((e) => !cancelled && setError("Temperatur: " + e.message));
    }
    return () => {
      cancelled = true;
    };
  }, [lake, station]);

  const series = useMemo(
    () => buildSeries(level, precip, temperature, range.from, range.to, color),
    [level, precip, temperature, range, color],
  );

  //femårs-snitt för vald sjö och vald period
  const averages = useMemo(() => enableAverages? {
    // vatld sjö och vald period, med "includingSelected" för att inkludera valt år i medelvärdet
    level: fiveYearAverage(level, range, "includingSelected"),
    rain: fiveYearAverage(precip, range),} : undefined, [enableAverages, level, precip, range]
  );

  // Historik: samma period, ett år bakåt per rad. Valt år i sjöns färg.
  const history: HistoryRow[] = useMemo(
    () =>
      Array.from({ length: HISTORY_YEARS }, (_, n) => {
        const rowColor = n === 0 ? color : GRAY;
        const from = shiftYears(range.from, n);
        const to = shiftYears(range.to, n);
        return {
          label: String(from.getFullYear()),
          color: rowColor,
          series: buildSeries(level, precip, temperature,from, to, rowColor),
        };
      }),
    [level, precip, temperature, range, color],
  );

  return (
    <>
    <LakeChart
      subtitle={title}
      range={range}
      onRangeChange={setRange}
      error={error}
      leftLabel="Vattennivå (m ö.h.)"
      rightLabel="Nederbörd (mm)"
      series={series}
      averages={averages}
      history={history}
    />

    {!compact && (
      <LakeInsights
        level={level}
        precip={precip}
        range={range}
        temperature={temperature}
        years={HISTORY_YEARS - 1}
      />
    )}
  </>);
}