import { useMemo } from "react";
import { Lightbulb, ArrowUp, ArrowDown, Minus } from "lucide-react";
import type { DateRangeValue } from "@/types/dateRange";
import type { ChartPoint } from "@/types/lake";

/* ---------- typer ---------- */

interface LakeInsightsProps {
  level: ChartPoint[];   // dagsmedel av vattennivå (stigande x)
  precip: ChartPoint[];  // dygnssumma nederbörd (stigande x)
  temperature?: ChartPoint[]; // dygnsmedeltemperatur (stigande x)
  range: DateRangeValue; // vald period
  years?: number;        // hur många år bakåt som ingår i jämförelsen (standard 4)
}

type Delta = { text: string; dir: "up" | "down" | "flat" };

/* ---------- hjälpfunktioner ---------- */

const NO_POINTS: ChartPoint[] = [];

const DAY = 86_400_000;

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

const shiftYears = (d: Date, n: number) =>
  new Date(d.getFullYear() - n, d.getMonth(), d.getDate());

const inRange = (pts: ChartPoint[], from: Date, to: Date) =>
  pts.filter((p) => p.x >= startOfDay(from) && p.x <= startOfDay(to));

const mean = (xs: number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;

const sum = (pts: ChartPoint[]) => pts.reduce((a, p) => a + p.y, 0);

// Närmaste punkt inom några dygn (om exakt dag saknas)
const nearest = (pts: ChartPoint[], x: number, maxDays = 3) => {
  let best: ChartPoint | undefined;
  for (const p of pts) {
    const d = Math.abs(p.x - x);
    if (d <= maxDays * DAY && (!best || d < Math.abs(best.x - x))) best = p;
  }
  return best;
};

const fmtNum = (n: number, digits: number) =>
  n.toLocaleString("sv-SE", { minimumFractionDigits: digits, maximumFractionDigits: digits });

const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString("sv-SE", { day: "numeric", month: "short", year: "numeric" });

const sign = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "");

// Skillnad i nivå (meter in, centimeter ut)
const levelDelta = (diffM: number): Delta => {
  const cm = Math.round(diffM * 100);
  return {
    text: `${sign(cm)}${Math.abs(cm)} cm`,
    dir: cm > 0 ? "up" : cm < 0 ? "down" : "flat",
  };
};

// Skillnad i nederbörd (mm och procent)
const precipDelta = (cur: number, ref: number): Delta => {
  const diff = cur - ref;
  const rounded = Math.round(diff * 10) / 10;
  const pct = ref > 0 ? ` (${sign(diff)}${Math.abs(Math.round((diff / ref) * 100))} %)` : "";
  return {
    text: `${sign(rounded)}${fmtNum(Math.abs(rounded), 1)} mm${pct}`,
    dir: rounded > 0 ? "up" : rounded < 0 ? "down" : "flat",
  };
};

// Skillnad i temperatur (grader)
const tempDelta = (diff: number): Delta => {
  const r = Math.round(diff * 10) / 10;
  return {
    text: `${sign(r)}${fmtNum(Math.abs(r), 1)} °C`,
    dir: r > 0 ? "up" : r < 0 ? "down" : "flat",
  };
};

/* ---------- liten ruta ---------- */

function Stat({ label, value, sub, delta }: {
  label: string; value: string; sub?: string; delta?: Delta | null;
}) {
  const Icon = delta?.dir === "up" ? ArrowUp : delta?.dir === "down" ? ArrowDown : Minus;
  return (
    <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white/90">{value}</p>
      {delta && (
        <p className="mt-1 flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
          <Icon className="h-4 w-4" />
          {delta.text}
        </p>
      )}
      {sub && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{sub}</p>}
    </div>
  );
}

/* ---------- komponenten ---------- */

export default function LakeInsights({
  level, precip, temperature = NO_POINTS, range, years = 4,
}: LakeInsightsProps) {
  const card = "rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]";

  const ins = useMemo(() => {
    const { from, to } = range;

    /* ----- vattennivå ----- */
    const cur = inRange(level, from, to);
    const latest = cur.length ? cur[cur.length - 1] : null;

    let max: ChartPoint | null = null;
    let min: ChartPoint | null = null;
    for (const p of cur) {
      if (!max || p.y > max.y) max = p;
      if (!min || p.y < min.y) min = p;
    }

    // Samma dag förra året
    const lastYearSameDay = latest
      ? nearest(level, shiftYears(new Date(latest.x), 1).getTime())
      : undefined;

    // Snitt för samma period (från periodstart till senaste mätdag) de senaste åren
    const windowEnd = latest ? new Date(latest.x) : to;
    const prevMeans: number[] = [];
    for (let n = 1; n <= years; n++) {
      const m = mean(inRange(level, shiftYears(from, n), shiftYears(windowEnd, n)).map((p) => p.y));
      if (m !== null) prevMeans.push(m);
    }
    const avgPrev = mean(prevMeans);

    /* ----- nederbörd ----- */
    const curP = inRange(precip, from, to);
    const curTotal = curP.length ? sum(curP) : null;
    const precipEnd = curP.length ? new Date(curP[curP.length - 1].x) : to;

    // Samma period tidigare år (till sista nederbördsdagen, så att jämförelsen blir rättvis)
    const prevTotals: number[] = [];
    let lastYearTotal: number | null = null;
    for (let n = 1; n <= years; n++) {
      const pts = inRange(precip, shiftYears(from, n), shiftYears(precipEnd, n));
      if (!pts.length) continue;
      const t = sum(pts);
      if (n === 1) lastYearTotal = t;
      prevTotals.push(t);
    }
    const avgPrevTotal = mean(prevTotals);

    /* ----- temperatur (dygnsmedel) ----- */
    const curT = inRange(temperature, from, to);
    let tMax: ChartPoint | null = null;
    let tMin: ChartPoint | null = null;
    for (const p of curT) {
      if (!tMax || p.y > tMax.y) tMax = p;
      if (!tMin || p.y < tMin.y) tMin = p;
    }
    const tMean = mean(curT.map((p) => p.y));

    // Samma period förra året (till sista dagen med temperatur)
    const tEnd = curT.length ? new Date(curT[curT.length - 1].x) : to;
    const lastYearT = inRange(temperature, shiftYears(from, 1), shiftYears(tEnd, 1));
    const lastYearTMean = mean(lastYearT.map((p) => p.y));

    return {
      latest, max, min, lastYearSameDay, avgPrev, prevYears: prevMeans.length,
      curTotal, lastYearTotal, avgPrevTotal, prevTotalYears: prevTotals.length,
      tMax, tMin, tMean, lastYearTMean,
    };
  }, [level, precip, temperature, range, years]);

  const NO_DATA = "–";
  const m = (n: number) => `${fmtNum(n, 2)} m`;

  return (
    <section className={`${card} p-5 sm:p-6`}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-3 text-xl font-semibold text-gray-900 dark:text-white/90">
          <Lightbulb /> Jämförelse av vattennivå, nederbörd och temperatur
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {fmtDate(range.from.getTime())} – {fmtDate(range.to.getTime())}
        </p>
      </header>

      {/* ===== Vattennivå ===== */}
      <h4 className="mb-2 text-base font-semibold text-gray-900 dark:text-white/90">Vattennivå</h4>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat
          label="Senaste nivå"
          value={ins.latest ? m(ins.latest.y) : NO_DATA}
          sub={ins.latest ? fmtDate(ins.latest.x) : "Ingen data för perioden"}
        />
        <Stat
          label="Mot samma dag förra året"
          value={ins.lastYearSameDay ? m(ins.lastYearSameDay.y) : NO_DATA}
          delta={ins.latest && ins.lastYearSameDay ? levelDelta(ins.latest.y - ins.lastYearSameDay.y) : null}
          sub={ins.lastYearSameDay ? `Då: ${fmtDate(ins.lastYearSameDay.x)}` : "Ingen data förra året"}
        />
        <Stat
          label={`Mot snitt, senaste ${ins.prevYears || years} åren`}
          value={ins.avgPrev !== null ? m(ins.avgPrev) : NO_DATA}
          delta={ins.latest && ins.avgPrev !== null ? levelDelta(ins.latest.y - ins.avgPrev) : null}
          sub="Samma period, medelnivå"
        />
        <Stat
          label="Högsta nivå i perioden"
          value={ins.max ? m(ins.max.y) : NO_DATA}
          sub={ins.max ? fmtDate(ins.max.x) : undefined}
        />
        <Stat
          label="Lägsta nivå i perioden"
          value={ins.min ? m(ins.min.y) : NO_DATA}
          sub={ins.min ? fmtDate(ins.min.x) : undefined}
        />
      </div>
      

      {/* ===== Nederbörd ===== */}
      <h4 className="mb-2 text-base font-semibold text-gray-900 dark:text-white/90 gap">Nederbörd</h4>
      
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        
        <Stat
          label="Total nederbörd i perioden"
          value={ins.curTotal !== null ? `${fmtNum(ins.curTotal, 1)} mm` : NO_DATA}
          sub={ins.curTotal === null ? "Ingen data för perioden" : undefined}
        />
        <Stat
          label="Mot samma period förra året"
          value={ins.lastYearTotal !== null ? `${fmtNum(ins.lastYearTotal, 1)} mm` : NO_DATA}
          delta={
            ins.curTotal !== null && ins.lastYearTotal !== null
              ? precipDelta(ins.curTotal, ins.lastYearTotal)
              : null
          }
          sub={ins.lastYearTotal === null ? "Ingen data förra året" : undefined}
        />
        <Stat
          label={`Mot snitt, senaste ${ins.prevTotalYears || years} åren`}
          value={ins.avgPrevTotal !== null ? `${fmtNum(ins.avgPrevTotal, 1)} mm` : NO_DATA}
          delta={
            ins.curTotal !== null && ins.avgPrevTotal !== null
              ? precipDelta(ins.curTotal, ins.avgPrevTotal)
              : null
          }
          sub="Samma period, total nederbörd"
        /><p className="mt-3 text-xs text-red-500 dark:text-red-500">
            Nederbörd saknar data innan augusti 2026 just nu.
          </p>
    
        
      </div>

      {/* ===== Temperatur ===== */}
      <h4 className="mb-2 text-base font-semibold text-gray-900 dark:text-white/90">Temperatur</h4>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Högsta dygnstemperatur"
          value={ins.tMax ? `${fmtNum(ins.tMax.y, 1)} °C` : NO_DATA}
          sub={ins.tMax ? fmtDate(ins.tMax.x) : "Ingen data för perioden"}
        />
        <Stat
          label="Lägsta dygnstemperatur"
          value={ins.tMin ? `${fmtNum(ins.tMin.y, 1)} °C` : NO_DATA}
          sub={ins.tMin ? fmtDate(ins.tMin.x) : "Ingen data för perioden"}
        />
        <Stat
          label="Medeltemperatur i perioden"
          value={ins.tMean !== null ? `${fmtNum(ins.tMean, 1)} °C` : NO_DATA}
          sub={ins.tMean === null ? "Ingen data för perioden" : "Medel av dygnsmedel"}
        />
        <Stat
          label="Mot samma period förra året"
          value={ins.lastYearTMean !== null ? `${fmtNum(ins.lastYearTMean, 1)} °C` : NO_DATA}
          delta={
            ins.tMean !== null && ins.lastYearTMean !== null
              ? tempDelta(ins.tMean - ins.lastYearTMean)
              : null
          }
          sub={ins.lastYearTMean === null ? "Ingen data förra året" : "Förra årets medeltemperatur"}
        />
      </div>
    </section>
  );
}