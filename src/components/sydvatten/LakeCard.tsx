import { useEffect, useMemo, useState } from "react";
import fetchAPI from "@/APIservices/APIClient";
import LakeChart, {
  type ChartPoint,
  type DateRangeValue,
  type HistoryRow,
  type LakeSeries,
} from "@/components/sydvatten/LakeChart";
import { PRECIPITATION_COLOR } from "@/utils/chart";

type Props = {
  lake: string;   // namn i API:t, t.ex. "vomb"
  title: string;  // visas i kortet, t.ex. "Vomb"
  color: string;  // sjöns färg, t.ex. LAKE_COLORS.vomb
  defaultRange?: DateRangeValue;
};

const GRAY = "#98a2b3";
const HISTORY_YEARS = 5;

// Fallback: senaste 25 dagarna
const lastDays = (n: number): DateRangeValue => {
  const to = new Date();
  const from = new Date(to.getFullYear(), to.getMonth(), to.getDate() - n);
  return { from, to };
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
  from: Date,
  to: Date,
  waterColor: string,
): LakeSeries[] => [
  { name: "Vattennivå", type: "area", color: waterColor, data: inRange(level, from, to) },
  { name: "Nederbörd", type: "bar", color: PRECIPITATION_COLOR, axis: "right", data: inRange(precip, from, to) },
];

/* ---------- komponenten ---------- */

export default function LakeCard({ lake, title, color, defaultRange }: Props) {
  const [level, setLevel] = useState<ChartPoint[]>([]);
  const [precip, setPrecip] = useState<ChartPoint[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<DateRangeValue>(defaultRange ?? lastDays(25));

  // Hämta om när sjön byts
  useEffect(() => {
    let cancelled = false;
    setError(null);
    setLevel([]);
    setPrecip([]);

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

    return () => {
      cancelled = true;
    };
  }, [lake]);

  const series = useMemo(
    () => buildSeries(level, precip, range.from, range.to, color),
    [level, precip, range, color],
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
          series: buildSeries(level, precip, from, to, rowColor),
        };
      }),
    [level, precip, range, color],
  );

  return (
    <LakeChart
      subtitle={title}
      range={range}
      onRangeChange={setRange}
      error={error}
      leftLabel="Vattennivå (m ö.h.)"
      rightLabel="Nederbörd (mm)"
      series={series}
      history={history}
    />
  );
}