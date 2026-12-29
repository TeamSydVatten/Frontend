import { useEffect, useMemo, useState } from "react";
import { Zap } from "lucide-react";
import { getPowerDaily } from "@/APIservices/power";
import YearBarChart from "@/components/sydvatten/YearBarChart";
import ChartExportMenu from "@/components/exportMenu/ChartExportMenu";
import DescriptionModalButton from "@/components/sydvatten/descriptionModal/DescriptionModalButton";
import { electricityYearlyDescription } from "@/data/descriptionData";
import { toFileName } from "@/utils/chartExport";
import { ELECTRICITY_COLOR, ELECTRICITY_PARTIAL_COLOR } from "@/utils/chart";
import type { PowerRow } from "@/types/api";
import type { FacilityOption } from "@/types/ElectricityData";

interface Props {
  facilities: FacilityOption[];
  yearsBack?: number;
}

interface YearTotals {
  year: number;
  byLocation: Record<string, number>; // kWh
  total: number;                      // kWh
  partial: boolean;
}

const toGWh = (kwh: number) => kwh / 1_000_000;
const CARD = "rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]";
const CHART_ID = "electricity-yearly";

export default function YearlyElectricityChart({ facilities, yearsBack = 5 }: Props) {
  const [years, setYears] = useState<YearTotals[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [facilityId, setFacilityId] = useState("total");
  const [hidden, setHidden] = useState<Set<number>>(new Set());

  useEffect(() => {
    let cancelled = false;
    const today = new Date();
    const thisYear = today.getFullYear();
    const list = Array.from({ length: yearsBack }, (_, i) => thisYear - yearsBack + 1 + i);

    (async () => {
      try {
        setLoading(true);
        const results = await Promise.all(
          list.map(async (year): Promise<YearTotals> => {
            const isCurrent = year === thisYear;
            const to = isCurrent ? today.toISOString().slice(0, 10) : `${year}-12-31`;
            const res = (await getPowerDaily(`${year}-01-01`, to)) as { data: PowerRow[] };

            const byLocation: Record<string, number> = {};
            for (const r of res.data ?? []) {
              const v = Number(r.usage);
              if (!r.location || !Number.isFinite(v)) continue;
              byLocation[r.location] = (byLocation[r.location] ?? 0) + v;
            }
            const total = Object.values(byLocation).reduce((a, b) => a + b, 0);
            return { year, byLocation, total, partial: isCurrent };
          }),
        );
        if (!cancelled) {
          setYears(results.filter((y) => y.total > 0));
          setError(null);
        }
      } catch (e) {
        console.error("Yearly power error", e);
        if (!cancelled) setError("Kunde inte hämta årsdata för el");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [yearsBack]);

  const facility = facilities.find((f) => f.id === facilityId);
  const name = facility?.label ?? "Alla anläggningar";

  const valueOf = (y: YearTotals): number =>
    facility ? (y.byLocation[facility.location] ?? 0) : y.total;

  const visible = useMemo(() => years.filter((y) => !hidden.has(y.year)), [years, hidden]);

  const toggleYear = (year: number) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(year)) next.delete(year);
      else next.add(year);
      return next;
    });

  const categories = visible.map((y) => (y.partial ? `${y.year} (hittills)` : String(y.year)));
  const values = visible.map((y) => Number(toGWh(valueOf(y)).toFixed(3)));
  const colors = visible.map((y) => (y.partial ? ELECTRICITY_PARTIAL_COLOR : ELECTRICITY_COLOR));

  // Förändring mot föregående visade år, bara när båda är kompletta
  const deltas = visible
    .map((y, i) => {
      const prev = visible[i - 1];
      if (!prev || y.partial || prev.partial) return null;
      const before = valueOf(prev);
      if (before <= 0) return null;
      return { year: y.year, change: ((valueOf(y) - before) / before) * 100 };
    })
    .filter((d): d is { year: number; change: number } => d !== null);

  return (
    <section className={`${CARD} p-5 sm:p-6`}>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-500/15">
            <Zap />
          </div>
          <div>
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white/90">
              Elförbrukning år för år
            </h3>
            <p className="text-base text-gray-500 dark:text-gray-400">{name} · GWh</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <select
            value={facilityId}
            onChange={(e) => setFacilityId(e.target.value)}
            aria-label="Välj verk"
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="total">Total elförbrukning</option>
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Välj år att jämföra">
            {years.map((y) => {
              const on = !hidden.has(y.year);
              return (
                <button
                  key={y.year}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleYear(y.year)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    on
                      ? "border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400"
                      : "border-gray-200 text-gray-400 dark:border-gray-700"
                  }`}
                >
                  {y.year}
                </button>
              );
            })}
          </div>
              
          <ChartExportMenu
            chartId={CHART_ID}
            title="Elförbrukning år för år"
            subtitle={`${name} · GWh`}
            fileName={toFileName("elforbrukning-ar", name)}
          />
        </div>
      </header>
      <div className="mb-4 space-y-1 text-sm text-gray-500 dark:text-gray-400">
          <p>
            Total elförbrukning per år vid Sydvattens vattenverk och pumpstationer, i GWh
            (1 GWh = 1 000 000 kWh). Datan kommer från Sydvattens mätdata för el och summeras per år.
          </p>
          <p>
            Används för att följa hur energianvändningen utvecklas över tid och jämföra verken.
            Procentsiffrorna visar förändring mot föregående visade år. Innevarande år är inte
            komplett och jämförs därför inte procentuellt.
          </p>
        </div>        
      {error && <p className="mb-3 text-sm text-red-600">Kunde inte hämta data: {error}</p>}

      <div className={`p-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-160 2xl:min-w-full">
            <YearBarChart
              chartId={CHART_ID}
              seriesName="Elförbrukning"
              categories={categories}
              values={values}
              colors={colors}
              unit="GWh"
            />
          </div>
        </div>

        {deltas.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
            {deltas.map((d) => (
              <li key={d.year}>
                {d.year}:{" "}
                <span className="font-medium tabular-nums">
                  {d.change > 0 ? "+" : ""}
                  {d.change.toLocaleString("sv-SE", { maximumFractionDigits: 1 })} %
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-400">
            {visible.some((y) => y.partial)
              ? "Innevarande år är inte komplett och jämförs inte procentuellt mot hela år."
              : ""}
          </p>
          <DescriptionModalButton data={electricityYearlyDescription} />
        </div>
      </div>
    </section>
  );
}