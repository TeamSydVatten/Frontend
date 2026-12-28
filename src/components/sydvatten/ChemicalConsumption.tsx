import { useMemo, useState } from "react";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import ComponentCard from "../TailAdminComponents/common/ComponentCard";
import DateRangePicker from "@/components/sydvatten/DateRangePicker";

import type { MonthlyProduction } from "@/types/production";
import type { DateRangeValue } from "@/types/dateRange";

import { BASE_OPTIONS, PLANT_COLORS, PRODUCTION_COLOR } from "@/utils/chart";
import { formatMonth, formatNumber } from "@/utils/production";
import ChartExportMenu from "@/components/exportMenu/ChartExportMenu";
import { toFileName, formatPeriod } from "@/utils/chartExport";

const CHART_ID = "chemical-consumption";

const DEFAULT_DOSE = 25;
const DEFAULT_PRICE = 35;

const DEFAULT_RANGE: DateRangeValue = {
  from: new Date(2025, 0, 1),
  to: new Date(2025, 11, 31),
};

type Granularity = "yearly" | "monthly" | "daily";

interface DailyProduction {
  date: string;
  m3: number;
}

interface ChemicalConsumptionProps {
  monthly: Record<string, MonthlyProduction[]>;
  daily?: Record<string, DailyProduction[]>;
}

interface ProductionPoint {
  date: string;
  production: number;
}

const numberFormatter = new Intl.NumberFormat("sv-SE", {
  maximumFractionDigits: 2,
});

const toISODate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatYear = (date: string) => date.slice(0, 4);

const getMonthKey = (date: string) => date.slice(0, 7);

const isWithinRange = (
  date: string,
  range: DateRangeValue,
  granularity: Granularity,
) => {
  const from = toISODate(range.from);
  const to = toISODate(range.to);

  if (granularity === "yearly") {
    return (
      formatYear(date) >= from.slice(0, 4) &&
      formatYear(date) <= to.slice(0, 4)
    );
  }

  if (granularity === "monthly") {
    return getMonthKey(date) >= from.slice(0, 7) &&
      getMonthKey(date) <= to.slice(0, 7);
  }

  return date.slice(0, 10) >= from && date.slice(0, 10) <= to;
};

export default function ChemicalConsumption({
  monthly,
  daily,
}: ChemicalConsumptionProps) {
  const names = Object.keys(monthly);

  const [selectedPlant, setSelectedPlant] = useState("Alla verk");
  const [chemicalDose, setChemicalDose] = useState(DEFAULT_DOSE);
  const [chemicalPrice, setChemicalPrice] = useState(DEFAULT_PRICE);
  const [range, setRange] = useState<DateRangeValue>(DEFAULT_RANGE);
  const [granularity, setGranularity] = useState<Granularity>("monthly");

  const availablePlants = names.includes("Alla verk")
    ? names
    : ["Alla verk", ...names];

  const hasDailyData = Boolean(daily);

  const production = useMemo((): ProductionPoint[] => {
    const source =
      granularity === "daily" && daily
        ? daily
        : monthly;

    const sourceNames = selectedPlant === "Alla verk"
      ? Object.keys(source).filter((name) => name !== "Alla verk")
      : [selectedPlant];

    const rows: ProductionPoint[] = [];

    for (const name of sourceNames) {
      const plantData = source[name] ?? [];

      for (const row of plantData) {
        const date =
          granularity === "daily" && daily
            ? (row as DailyProduction).date.slice(0, 10)
            : `${(row as MonthlyProduction).month}-01`;

        if (!isWithinRange(date, range, granularity)) continue;

        const productionValue =
          granularity === "daily" && daily
            ? (row as DailyProduction).m3
            : (row as MonthlyProduction).m3;

        rows.push({
          date:
            granularity === "yearly"
              ? formatYear(date)
              : granularity === "monthly"
                ? getMonthKey(date)
                : date,
          production: productionValue,
        });
      }
    }

    const grouped = new Map<string, number>();

    for (const row of rows) {
      grouped.set(
        row.date,
        (grouped.get(row.date) ?? 0) + row.production,
      );
    }

    return [...grouped.entries()]
      .map(([date, production]) => ({
        date,
        production,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [monthly, daily, selectedPlant, range, granularity]);

  const totalProduction = production.reduce(
    (total, row) => total + row.production,
    0,
  );

  // g/m³ × m³ / 1000 = kg
  const totalChemical = (totalProduction * chemicalDose) / 1000;

  // kr/kg × kg = kr
  const totalCost = totalChemical * chemicalPrice;

  // kr per producerad m³
  const costPerM3 = (chemicalDose * chemicalPrice) / 1000;

  const chartData = production.map((row) => ({
    date: row.date,
    cost: (row.production * chemicalDose * chemicalPrice) / 1000,
  }));

  const period = range
    ? formatPeriod(range.from, range.to)
    : undefined;

  const categories = chartData.map((row) => {
    if (granularity === "yearly") return row.date;
    if (granularity === "monthly") return formatMonth(`${row.date}-01`);
    return new Date(`${row.date}T00:00:00`).toLocaleDateString("sv-SE", {
      day: "numeric",
      month: "short",
    });
  });

  const options: ApexOptions = {
    ...BASE_OPTIONS,
    chart: {
      ...BASE_OPTIONS.chart,
      id: CHART_ID,
      toolbar: { show: false },
    },
    colors: [PLANT_COLORS[selectedPlant] ?? PRODUCTION_COLOR],
    stroke: {
      width: 2,
      curve: "smooth",
    },
    fill: {
      type: "gradient",
      gradient: {
        opacityFrom: 0.3,
        opacityTo: 0.02,
      },
    },
    xaxis: {
      categories,
      labels: {
        rotate: granularity === "daily" ? -45 : 0,
      },
    },
    yaxis: {
      title: {
        text: "Beräknad kostnad (kr)",
      },
      labels: {
        formatter: (value) => formatNumber(value),
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${formatNumber(value)} kr`,
      },
    },
    dataLabels: {
      enabled: false,
    },
  };

  const series = [
    {
      name: "Beräknad kostnad",
      data: chartData.map((row) => Math.round(row.cost)),
    },
  ];

  return (
    <ComponentCard
      title="Kemikalieförbrukning per producerad kubik vatten"
      desc="Visa kostnader och kemikalieförbrukning per producerad vattenmängd där tillförlitliga data finns."
    >
      {/* Header och datumval */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <select
          value={selectedPlant}
          onChange={(event) => setSelectedPlant(event.target.value)}
          aria-label="Välj produktionsanläggning"
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
        >
          {availablePlants.map((plant) => (
            <option key={plant} value={plant}>
              {plant}
            </option>
          ))}
        </select>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-lg border border-gray-200 p-1 dark:border-gray-700">
            {(
              [
                ["yearly", "Årlig"],
                ["monthly", "Månatlig"],
                ["daily", "Daglig"],
              ] as const
            ).map(([value, label]) => {
              const disabled = value === "daily" && !hasDailyData;

              return (
                <button
                  key={value}
                  type="button"
                  disabled={disabled}
                  title={
                    disabled
                      ? "Daglig produktionsdata saknas"
                      : undefined
                  }
                  onClick={() => setGranularity(value)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    granularity === value
                      ? "bg-green-600 text-white"
                      : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <DateRangePicker
            value={range}
            onChange={setRange}
          />
        </div>
      </div>

      {/* Simulation controls */}
      <div className="mb-6 grid gap-6 rounded-xl border border-gray-200 bg-gray-50/70 p-5 dark:border-gray-800 dark:bg-gray-900/40 md:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <label
              htmlFor="chemical-dose"
              className="text-sm font-medium text-gray-700 dark:text-gray-200"
            >
              Kemikalieförbrukning
            </label>

            <span className="font-semibold text-green-700 dark:text-green-400">
              {chemicalDose} g/m³
            </span>
          </div>

          <input
            id="chemical-dose"
            type="range"
            min="0"
            max="100"
            step="1"
            value={chemicalDose}
            onChange={(event) =>
              setChemicalDose(Number(event.target.value))
            }
            className="h-2 w-full cursor-pointer accent-green-600"
          />

          <div className="mt-2 flex justify-between text-xs text-gray-400">
            <span>0 g/m³</span>
            <span>100 g/m³</span>
          </div>

          <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            Simulerad mängd kemikalie per producerad kubikmeter vatten.
          </p>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <label
              htmlFor="chemical-price"
              className="text-sm font-medium text-gray-700 dark:text-gray-200"
            >
              Kemikaliepris
            </label>

            <span className="font-semibold text-green-700 dark:text-green-400">
              {chemicalPrice} kr/kg
            </span>
          </div>

          <input
            id="chemical-price"
            type="range"
            min="0"
            max="200"
            step="1"
            value={chemicalPrice}
            onChange={(event) =>
              setChemicalPrice(Number(event.target.value))
            }
            className="h-2 w-full cursor-pointer accent-green-600"
          />

          <div className="mt-2 flex justify-between text-xs text-gray-400">
            <span>0 kr/kg</span>
            <span>200 kr/kg</span>
          </div>

          <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            Simulerat inköpspris per kilogram kemikalie.
          </p>
        </div>

        <div className="flex justify-end md:col-span-2">
          <button
            type="button"
            onClick={() => {
              setChemicalDose(DEFAULT_DOSE);
              setChemicalPrice(DEFAULT_PRICE);
            }}
            className="text-xs font-medium text-gray-500 transition-colors hover:text-green-700 dark:text-gray-400 dark:hover:text-green-400"
          >
            Återställ värden
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Producerad vattenmängd"
          value={`${formatNumber(totalProduction)} m³`}
          description="Total produktion under perioden"
        />

        <KpiCard
          title="Kemikalieförbrukning"
          value={`${numberFormatter.format(totalChemical)} kg`}
          description={`${chemicalDose} gram per m³`}
        />

        <KpiCard
          title="Kostnad per m³"
          value={`${numberFormatter.format(costPerM3)} kr`}
          description="Beräknad kemikaliekostnad"
          highlight
        />

        <KpiCard
          title="Total kemikaliekostnad"
          value={`${formatNumber(totalCost)} kr`}
          description="Beräknad kostnad under perioden"
        />
      </div>

      {/* Chart */}
      <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800 sm:p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold text-gray-800 dark:text-white">
              Beräknad kemikaliekostnad över tid
            </h4>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {period ?? "Ingen produktionsdata tillgänglig"}
            </p>
          </div>

          <ChartExportMenu
            chartId={CHART_ID}
            title="Beräknad kemikaliekostnad"
            subtitle={period}
            fileName={toFileName(
              "kemikaliekostnad",
              period ?? "",
            )}
          />
        </div>

        {production.length > 0 ? (
          <Chart
            options={options}
            series={series}
            type="area"
            height={300}
          />
        ) : (
          <div className="flex h-75 items-center justify-center text-sm text-gray-500">
            Ingen produktionsdata tillgänglig.
          </div>
        )}
      </div>

      {/* Calculation explanation */}
      <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Beräkningsunderlag
        </p>

        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Kostnaden beräknas genom att multiplicera kemikaliedoseringen
          med producerad vattenmängd och kemikaliepriset.
        </p>

        <p className="mt-2 font-mono text-xs text-gray-500 dark:text-gray-400">
          (g/m³ × m³ ÷ 1000) × kr/kg
        </p>

        <p className="mt-3 text-xs text-red-500 dark:text-red-500">
            Innehåller endast MOCKDATA, kan inte användas för att dra slutsatser om faktiskt utveckling. 
          </p>
      </div>
    </ComponentCard>
  );
}

interface KpiCardProps {
  title: string;
  value: string;
  description: string;
  highlight?: boolean;
}

function KpiCard({
  title,
  value,
  description,
  highlight = false,
}: KpiCardProps) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight
          ? "border-green-200 bg-green-50/70 dark:border-green-900 dark:bg-green-950/20"
          : "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
      }`}
    >
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {title}
      </p>

      <p
        className={`mt-2 text-xl font-semibold ${
          highlight
            ? "text-green-700 dark:text-green-400"
            : "text-gray-800 dark:text-white"
        }`}
      >
        {value}
      </p>

      <p className="mt-1 text-xs text-gray-400">
        {description}
      </p>
    </div>
  );
}