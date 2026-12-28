import { useEffect, useState } from "react";
import { Gauge } from "lucide-react";
import { getPowerDaily } from "@/APIservices/power";
import YearBarChart from "@/components/sydvatten/YearBarChart";
import ChartExportMenu from "@/components/exportMenu/ChartExportMenu";
import { toFileName } from "@/utils/chartExport";
import { ELECTRICITY_COLOR } from "@/utils/chart";

// DEMODATA
const DEMO_WATER_MM3: Record<number, number> = {
  2021: 60,
  2022: 61,
  2023: 59,
  2024: 60,
  2025: 62,
  2026: 61,
};

interface Row { location: string; usage: number }
interface YearValue { year: number; kwhPerM3: number }

const CARD = "rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]";
const CHART_ID = "energy-per-m3";

export default function EnergyPerM3Chart({ yearsBack = 5 }: { yearsBack?: number }) {
  const [rows, setRows] = useState<YearValue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const thisYear = new Date().getFullYear();
    // Bara kompletta år, så innevarande år hoppas över
    const list = Array.from({ length: yearsBack }, (_, i) => thisYear - yearsBack + i)
      .filter((y) => DEMO_WATER_MM3[y]);

    (async () => {
      try {
        setLoading(true);
        const results = await Promise.all(
          list.map(async (year): Promise<YearValue> => {
            const res = (await getPowerDaily(`${year}-01-01`, `${year}-12-31`)) as { data: Row[] };
            const kwh = (res.data ?? []).reduce((sum, r) => {
              const v = Number(r.usage);
              return Number.isFinite(v) ? sum + v : sum;
            }, 0);
            // kWh / (miljoner m³ * 1 000 000) = kWh/m³
            return { year, kwhPerM3: kwh / (DEMO_WATER_MM3[year] * 1_000_000) };
          }),
        );
        if (!cancelled) {
          setRows(results.filter((r) => r.kwhPerM3 > 0));
          setError(null);
        }
      } catch (e) {
        console.error("Energy per m3 error", e);
        if (!cancelled) setError("Kunde inte hämta energidata");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [yearsBack]);

  return (
    <section className={`${CARD} p-5 sm:p-6`}>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
        
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15">
            <Gauge />
          </div>
          <div>
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white/90">
              Energi per m³ vatten
            </h3>
            <p className="text-base text-gray-500 dark:text-gray-400">kWh per m³ och år</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          
          <ChartExportMenu
            chartId={CHART_ID}
            title="Energi per m³ vatten"
            subtitle="kWh/m³ · vattenvolym är demonstrationsdata"
            fileName={toFileName("energi-per-m3")}
          />
        </div>
      </header>
      <div className="mb-4 space-y-1 text-sm text-gray-500 dark:text-gray-400">
        <p>
          Elförbrukning per producerad kubikmeter dricksvatten, i kWh per m³ och år. Beräknas som
          årets elförbrukning (alla anläggningar) delat med årets vattenvolym. Ett lägre värde
          betyder mer energieffektiv produktion.
        </p>
      </div>
      {error && <p className="mb-3 text-sm text-red-600">Kunde inte hämta data: {error}</p>}

      <div className={`p-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-160 2xl:min-w-full">
            <YearBarChart
              chartId={CHART_ID}
              seriesName="Energi per m³"
              categories={rows.map((r) => String(r.year))}
              values={rows.map((r) => Number(r.kwhPerM3.toFixed(3)))}
              colors={rows.map(() => ELECTRICITY_COLOR)}
              unit="kWh/m³"
              decimals={3}
            />
          </div>
        </div>
        <p className="mt-3 text-xs text-gray-400">Endast kompletta år visas.</p>
        <p className="mt-3 text-xs text-red-500 dark:text-red-500">
            Innehåller endast MOCKDATA, kan inte användas för att dra slutsatser om faktiskt utveckling. Alla platser är påhittade 
        </p>
      </div>
    </section>
  );
}