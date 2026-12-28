import { useEffect, useMemo, useState } from "react";
import fetchAPI from "@/APIservices/APIClient";
import LakeChart from "@/components/sydvatten/LakeChart";
import { energyEfficiencyDescription } from "@/data/descriptionData";
import type { DateRangeValue } from "@/types/dateRange";
import type { ChartPoint, HistoryRow, LakeSeries } from "@/types/lake";
import type { EfficiencyRow } from "@/types/energy";
const PLANTS = ["Vombverket", "Ringsjöverket"];
import { PLANT_COLORS } from "@/utils/chart";
const GRAY = "#98a2b3";
const HISTORY_YEARS = 5;

const DEFAULT_RANGE: DateRangeValue = {
  from: new Date(2025, 0, 1),
  to: new Date(2025, 11, 31),
};

interface PlantSummary {
  plant: string;
  energy: number;
  production: number;
  efficiency: number;
}

/* ---------- Hjälpfunktioner ---------- */

const dayX = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
};

const kwhToGWh = (kwh: number) => kwh / 1_000_000;


const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

const toISODate = (d: Date) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const shiftYears = (d: Date, n: number) =>
  new Date(d.getFullYear() - n, d.getMonth(), d.getDate());

const formatNumber = (value: number, decimals = 2) =>
  value.toLocaleString("sv-SE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const formatDate = (date: string) =>
  new Date(dayX(date)).toLocaleDateString("sv-SE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

/* Matchar energi och produktion på samma datum */

function calculateEfficiency(
  energyRows: { date: string; sum_usage: number }[],
  productionRows: { date: string; water_flow: number }[],
  plant: string
): EfficiencyRow[] {
  const productionMap = new Map(
    productionRows.map((row) => [
      row.date.slice(0, 10),
      row.water_flow,
    ])
  );

  return energyRows.flatMap((energy) => {
    const date = energy.date.slice(0, 10);
    const production = productionMap.get(date);

    if (production === undefined || production <= 0) return [];

    // water_flow anges i liter och räknas om till m³.
    const productionM3 = production / 1000;

    return [{
      plant,
      date,
      energy: energy.sum_usage,
      production,
      efficiency: energy.sum_usage / productionM3,
    }];
  });
}

/* Sammanställning för vald period */

function calculateSummary(
  data: EfficiencyRow[],
  plant: string,
  from: Date,
  to: Date
): PlantSummary {
  const rows = data.filter(
    (row) =>
      row.plant === plant &&
      dayX(row.date) >= startOfDay(from) &&
      dayX(row.date) <= startOfDay(to)
  );

  const energy = rows.reduce((sum, row) => sum + row.energy, 0);

  const productionLiters = rows.reduce(
    (sum, row) => sum + row.production,
    0
  );

  const production = productionLiters / 1000;

  return {
    plant,
    energy,
    production,
    efficiency: production > 0 ? energy / production : 0,
  };
}

/* Skapar diagramdata för ett vattenverk */

function buildPoints(
  data: EfficiencyRow[],
  plant: string,
  from: Date,
  to: Date
): ChartPoint[] {
  return data
    .filter(
      (row) =>
        row.plant === plant &&
        dayX(row.date) >= startOfDay(from) &&
        dayX(row.date) <= startOfDay(to)
    )
    .map((row) => ({
      x: dayX(row.date),
      y: row.efficiency,
    }))
    .sort((a, b) => a.x - b.x);
}

/* Bygger diagramserier */

function buildSeries(
  data: EfficiencyRow[],
  from: Date,
  to: Date
): LakeSeries[] {
  return PLANTS.map((plant) => ({
    name: plant,
    type: "line",
    color: PLANT_COLORS[plant],
    unit: "kWh/m³",
    data: buildPoints(data, plant, from, to),
  }));
}

/* ---------- KPI ---------- */

function Metric({
  title,
  value,
  unit,
  description,
}: {
  title: string;
  value: string;
  unit: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-transparent">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {title}
      </p>

      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-semibold text-gray-900 dark:text-white">
          {value}
        </span>

        <span className="text-sm text-gray-500">
          {unit}
        </span>
      </div>

      <p className="mt-2 text-xs text-gray-500">
        {description}
      </p>
    </div>
  );
}

/* ---------- Jämförelse mellan vattenverk ---------- */

function PlantComparison({
  current,
  previous,
}: {
  current: PlantSummary;
  previous: PlantSummary;
}) {
  const hasPrevious = previous.production > 0;

  const difference = hasPrevious
    ? ((current.efficiency - previous.efficiency) /
        previous.efficiency) *
      100
    : 0;

  const improved = difference < 0;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-transparent">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: PLANT_COLORS[current.plant] }}
          />

          <h4 className="font-semibold text-gray-900 dark:text-white">
            {current.plant}
          </h4>
        </div>

        {hasPrevious && (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              improved
                ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : difference > 0
                  ? "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                  : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
            }`}
          >
            {difference > 0 ? "+" : ""}
            {formatNumber(difference, 1)} %
          </span>
        )}
      </div>

      <div className="mt-4">
        <p className="text-2xl font-semibold text-gray-900 dark:text-white">
          {formatNumber(current.efficiency)}
          <span className="ml-1 text-sm font-normal text-gray-500">
            kWh/m³
          </span>
        </p>

        <p className="mt-1 text-xs text-gray-500">
          {hasPrevious
            ? `Föregående år: ${formatNumber(previous.efficiency)} kWh/m³`
            : "Ingen jämförbar data från föregående år"}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 dark:border-gray-800">
        <div>
          <p className="text-xs text-gray-500">
            Energiförbrukning
          </p>

          <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
            {formatNumber(kwhToGWh(current.energy), 2)} GWh
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">
            Vattenproduktion
          </p>

          <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
            {formatNumber(current.production, 0)} m³
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Huvudkomponenten ---------- */

export default function EnergyEfficiency() {
  const [data, setData] = useState<EfficiencyRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [range, setRange] =
    useState<DateRangeValue>(DEFAULT_RANGE);

  // Hämtar fem års data för att kunna visa historik.
  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      setError(null);
      setData([]);

      try {
        const fromDate = toISODate(
          shiftYears(range.from, HISTORY_YEARS - 1)
        );

        const toDate = toISODate(range.to);

        const results = await Promise.all(
          PLANTS.map(async (plant) => {
            const [energy, production] = await Promise.all([
              fetchAPI.getPowerDailySum(
                plant,
                fromDate,
                toDate
              ),
              fetchAPI.getProductionDailySum(
                plant,
                fromDate,
                toDate
              ),
            ]);

            return calculateEfficiency(
              energy.data,
              production.data,
              plant
            );
          })
        );

        if (cancelled) return;

        setData(results.flat());
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error
              ? e.message
              : "Kunde inte hämta energidata."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [range]);

  // Aktuell period.
  const currentSummaries = useMemo(
    () =>
      PLANTS.map((plant) =>
        calculateSummary(data, plant, range.from, range.to)
      ),
    [data, range]
  );

  // Samma period föregående år.
  const previousSummaries = useMemo(
    () =>
      PLANTS.map((plant) =>
        calculateSummary(
          data,
          plant,
          shiftYears(range.from, 1),
          shiftYears(range.to, 1)
        )
      ),
    [data, range]
  );

  // Totala KPI-värden.
  const totalEnergy = currentSummaries.reduce(
    (sum, item) => sum + item.energy,
    0
  );

  const totalProduction = currentSummaries.reduce(
    (sum, item) => sum + item.production,
    0
  );

  const averageEfficiency =
    totalProduction > 0
      ? totalEnergy / totalProduction
      : 0;

  // Senaste mätning per vattenverk.
  const latestMeasurements = useMemo(
    () =>
      PLANTS.map((plant) =>
        data
          .filter(
            (row) =>
              row.plant === plant &&
              dayX(row.date) >= startOfDay(range.from) &&
              dayX(row.date) <= startOfDay(range.to)
          )
          .sort((a, b) => b.date.localeCompare(a.date))[0]
      ).filter((row) => row !== undefined),
    [data, range]
  );

  // Aktuellt diagram.
  const series = useMemo(
    () => buildSeries(data, range.from, range.to),
    [data, range]
  );

  // Historik: samma period, ett år bakåt per rad.
  const history: HistoryRow[] = useMemo(
    () =>
      Array.from({ length: HISTORY_YEARS }, (_, n) => {
        const from = shiftYears(range.from, n);
        const to = shiftYears(range.to, n);

        return {
          label: String(from.getFullYear()),
          color: n === 0 ? PLANT_COLORS.Vombverket : GRAY,
          series: buildSeries(data, from, to),
        };
      }),
    [data, range]
  );

  return (
    <div className="space-y-6">

      {/* Övergripande KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Metric
          title="Energieffektivitet"
          value={formatNumber(averageEfficiency)}
          unit="kWh/m³"
          description="Sammanlagd energi per producerad m³"
        />

        <Metric
          title="Energiförbrukning"
          value={formatNumber(kwhToGWh(totalEnergy), 2)}
          unit="GWh"
          description="Total förbrukning från båda vattenverken"
        />

        <Metric
          title="Vattenproduktion"
          value={formatNumber(totalProduction, 0)}
          unit="m³"
          description="Total produktion från båda vattenverken"
        />
      </div>
      
        {/* Historisk utveckling */}
      <div>
        <h4 className="mb-1 text-sm font-semibold text-gray-900 dark:text-white">
          Historisk energieffektivitet
        </h4>

        <p className="mb-3 text-xs text-gray-500">
          Jämför energieffektiviteten mellan vattenverken över tid.
          Lägre värde innebär mindre energiförbrukning per producerad m³.
        </p>

        {loading ? (
            <div className="py-12 text-center text-sm text-gray-500">
                Hämtar energidata...
            </div>
            ) : (
            <>

                <LakeChart
                subtitle="Energieffektivitet"
                range={range}
                onRangeChange={setRange}
                error={error}
                leftLabel="Energieffektivitet (kWh/m³)"
                rightLabel="Energieffektivitet (kWh/m³)"
                series={series}
                history={history}
                description={energyEfficiencyDescription}
                />
            </>
            )}
        </div>

      {/* Senaste mätningar */}
      <div>
        <h4 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
          Senaste mätningar
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {latestMeasurements.map((measurement) => (
            <div
              key={measurement.plant}
              className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-transparent"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  {measurement.plant}
                </p>

                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: PLANT_COLORS[measurement.plant],
                  }}
                />
              </div>

              <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">
                {formatNumber(measurement.efficiency)}
                <span className="ml-1 text-sm font-normal text-gray-500">
                  kWh/m³
                </span>
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Senaste mätning: {formatDate(measurement.date)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Jämförelse */}
      <div>
        <h4 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white ">
          Jämförelse mellan vattenverken
        </h4>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 ">
          {currentSummaries.map((current, index) => (
            <PlantComparison
              key={current.plant}
              current={current}
              previous={previousSummaries[index]}
            />
          ))}
        </div>
      </div>

      

    </div>
  );
}