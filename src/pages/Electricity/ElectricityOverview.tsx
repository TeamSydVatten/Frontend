import { useEffect, useMemo, useState } from "react";
import { MdElectricBolt } from "react-icons/md";
import { electricityDataById } from "@/data/electricityData";
import { getPowerDaily } from "@/APIservices/power";
import ElectricityLineChart from "@/components/sydvatten/electricity/ElectricityLineChart";
import ExportMenu from "@/components/exportMenu/ExportMenu";
import { exportChartPng, toFileName } from "@/utils/chartExport";
import { PLANT_COLORS } from "@/utils/chart";
import {
  MdTrendingDown,
  MdTrendingUp,
  MdRemove,
  MdInfoOutline,
} from "react-icons/md";
import PageBreadcrumb from "@/components/TailAdminComponents/common/PageBreadCrumb";
import DateRangePicker, {
  type DateRangeValue,
} from "@/components/sydvatten/DateRangePicker";
import { isoDate, useLatestPowerDate } from "@/hooks/useLatestPowerDate";
import DescriptionModalButton from "@/components/descriptionModal/DescriptionModalButton";
import { electricityPeriodDescription, nodataDescription } from "@/data/descriptionData";
import YearlyElectricityChart from "@/components/sydvatten/electricity/YearlyElectricityChart";

// Ett anrop per anläggning, så perioden begränsas till ett år
const MAX_PERIOD_DAYS = 365;
const POWER_PRESETS = [
  { labelKey: "dateRange.presets.week", days: 7 },
  { labelKey: "dateRange.presets.month", days: 30 },
  { labelKey: "dateRange.presets.quarter", days: 90 },
  { labelKey: "dateRange.presets.year", days: 365 },
];

interface PowerRow {
  location: string;
  timestamp: string;
  usage: number;
}

interface PowerResponse {
  data: PowerRow[];
}

interface DailyPoint {
  date: string;
  usage: number | null;
}
type TrendStatus = "decrease" | "increase" | "stable" | "missing";

interface EnergyInsight {
  id: string;
  name: string;
  change: number | null;
  status: TrendStatus;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const USAGE_CHART_ID = "electricity-usage";
const periodFormat = new Intl.DateTimeFormat("sv-SE", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const powerLocations: Record<string, string> = {
  vombverket: "Vombverket",
  ringsjoverket: "Ringsjöverket",
  teckomatorptPump: "Teckomatorp pumpstation",
};

const facilities = Object.values(electricityDataById);

function getPowerLocation(id: string, name: string) {
  return powerLocations[id] ?? name;
}

// NYTT: anläggningar i det format årsdiagrammet vill ha
const facilityOptions = facilities.map((facility) => ({
  id: facility.id,
  label: facility.name,
  location: getPowerLocation(facility.id, facility.name),
}));

function sumUsage(rows: PowerRow[]) {
  return rows.reduce((sum, row) => sum + row.usage, 0);
}

// ÄNDRAT: kWh -> GWh
function formatUsage(kwh: number) {
  return (kwh / 1_000_000).toLocaleString("sv-SE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  });
}

function dataKey(timestamp: string | number) {
  return new Date(timestamp).toLocaleDateString("sv-SE", {
    timeZone: "Europe/Stockholm",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

// Bygge med en serie där saknade dagar är inkluderade
function buildDailySeries(
  rows: PowerRow[],
  latestTime: number,
  days: number,
): DailyPoint[] {
  const grouped = new Map<string, number>();

  for (const row of rows) {
    const day = dataKey(row.timestamp);

    grouped.set(day, (grouped.get(day) ?? 0) + row.usage);
  }

  const lastDay = Date.parse(`${dataKey(latestTime)}T12:00:00Z`);

  return Array.from({ length: days }, (_, index) => {
    const time = lastDay - (days - 1 - index) * DAY_MS;
    const date = new Date(time).toISOString().slice(0, 10);

    return {
      date,
      usage: grouped.get(date) ?? null,
    };
  });
}

export default function ElOverview() {
  const [powerData, setPowerData] = useState<PowerRow[]>([]);
  const latestPowerDate = useLatestPowerDate();
  const [pickedRange, setPickedRange] = useState<DateRangeValue | null>(null);
  const [selectedFacility, setSelectedFacility] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Standard: senaste 7 dagarna med data
  const range = useMemo<DateRangeValue | null>(
    () =>
      pickedRange ??
      (latestPowerDate
        ? {
            from: new Date(latestPowerDate.getTime() - 6 * DAY_MS),
            to: latestPowerDate,
          }
        : null),
    [pickedRange, latestPowerDate],
  );

  // Antal dagar i vald period
  const period = range
    ? Math.round((range.to.getTime() - range.from.getTime()) / DAY_MS) + 1
    : 7;

  // Begränsa egna perioder till ett år (timdata)
  const handleRangeChange = (next: DateRangeValue) => {
    const days = Math.round((next.to.getTime() - next.from.getTime()) / DAY_MS) + 1;
    setPickedRange(
      days > MAX_PERIOD_DAYS
        ? { from: new Date(next.to.getTime() - (MAX_PERIOD_DAYS - 1) * DAY_MS), to: next.to }
        : next,
    );
  };

  useEffect(() => {
    if (!range) return;
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);

        // Hämta även lika lång period innan, för jämförelsen
        const from = new Date(range.from.getTime() - period * DAY_MS);
        const response = (await getPowerDaily(
          isoDate(from),
          isoDate(range.to),
        )) as PowerResponse;

        if (!Array.isArray(response.data)) {
          throw new Error("Ogiltigt API Svar");
        }

        const valid = response.data
          .filter(
            (row) =>
              row.location &&
              row.usage != null &&
              Number.isFinite(Number(row.usage)) &&
              Number.isFinite(Date.parse(row.timestamp)),
          )
          .map((row) => ({
            ...row,
            usage: Number(row.usage),
          }));

        if (!cancelled) {
          setPowerData(valid);
          setError(null);
        }
      } catch (err) {
        console.error("Power API error", err);

        if (!cancelled) {
          setPowerData([]);
          setError("Kunde inte hämta energidata");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [range, period]);

  //Här kommer filtrering av alla registrerade anläggningar

  const recognizedData = useMemo(() => {
    const names = new Set(
      facilities.map((facility) =>
        getPowerLocation(facility.id, facility.name),
      ),
    );
    return powerData.filter((row) => names.has(row.location));
  }, [powerData]);

  // Periodens sista dag (mitt på dagen, så tidszonen inte flyttar datumet)
  const latestTime = range
    ? Date.parse(`${isoDate(range.to)}T12:00:00Z`)
    : -Infinity;
  const hasData = Number.isFinite(latestTime) && recognizedData.length > 0;

  const { currentRows, previousRows } = useMemo(() => {
    if (!hasData) {
      return {
        currentRows: [] as PowerRow[],
        previousRows: [] as PowerRow[],
      };
    }

    const allDays = buildDailySeries([], latestTime, period * 2);

    const currentDays = new Set(
      allDays.slice(-period).map((point) => point.date),
    );

    const previousDays = new Set(
      allDays.slice(0, period).map((point) => point.date),
    );

    return {
      currentRows: recognizedData.filter((row) =>
        currentDays.has(dataKey(row.timestamp)),
      ),
      previousRows: recognizedData.filter((row) =>
        previousDays.has(dataKey(row.timestamp)),
      ),
    };
  }, [recognizedData, latestTime, period, hasData]);

  const totalUsage = sumUsage(currentRows);
  const previousUsage = sumUsage(previousRows);

  const namesWithData = new Set(
    [...currentRows, ...previousRows].map((row) => row.location),
  );

  const comparable =
    namesWithData.size > 0 &&
    [...namesWithData].every((name) => {
      const current = currentRows.filter((row) => row.location === name);

      const previous = previousRows.filter((row) => row.location === name);

      return (
        current.length > 0 &&
        current.length === previous.length &&
        new Set(current.map((row) => dataKey(row.timestamp))).size === period &&
        new Set(previous.map((row) => dataKey(row.timestamp))).size === period
      );
    });

  const totalChange =
    comparable && previousUsage > 0
      ? ((totalUsage - previousUsage) / previousUsage) * 100
      : null;

  const comparison = facilities
    .map((facility) => {
      const name = getPowerLocation(facility.id, facility.name);

      const rows = currentRows.filter((row) => row.location === name);

      return {
        facility,
        usage: sumUsage(rows),
        count: rows.length,
      };
    })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.usage - a.usage);

  const maxUsage = Math.max(...comparison.map((item) => item.usage), 1);
  const chartRows = currentRows.filter((row) => {
    if (selectedFacility === "all") return true;

    const facility = facilities.find((item) => item.id === selectedFacility);

    return facility
      ? row.location === getPowerLocation(facility.id, facility.name)
      : false;
  });

  // Data förberedlser till Taladmin Line Chart
  const chartData = (
    hasData ? buildDailySeries(chartRows, latestTime, period) : []
  ).map((point) => ({
    ...point,
    usage: point.usage === null ? null : point.usage / 1_000_000,
  }));

  // Sparar diagrammet som bild med vald anläggning och period
  const exportUsagePng = () => {
    if (!range) return;
    const facilityName =
      facilities.find((facility) => facility.id === selectedFacility)?.name ??
      "Alla anläggningar";
    const periodText = `${periodFormat.format(range.from)} – ${periodFormat.format(range.to)}`;
    return exportChartPng({
      chartId: USAGE_CHART_ID,
      title: "Förbrukning över tid",
      subtitle: `${facilityName} · ${periodText}`,
      fileName: toFileName("elforbrukning", facilityName, isoDate(range.from), isoDate(range.to)),
    });
  };

  const insights: EnergyInsight[] = facilities.map((facility) => {
    const name = getPowerLocation(facility.id, facility.name);

    const current = currentRows.filter((row) => row.location === name);

    const previous = previousRows.filter((row) => row.location === name);

    // Kontrollera om perioderna går att jämföra
    const comparable =
      current.length > 0 &&
      current.length === previous.length &&
      new Set(current.map((row) => dataKey(row.timestamp))).size === period &&
      new Set(previous.map((row) => dataKey(row.timestamp))).size === period;

    const oldTotal = sumUsage(previous);

    if (!comparable || oldTotal <= 0) {
      return {
        id: facility.id,
        name: facility.name,
        change: null,
        status: "missing",
      };
    }

    const change = ((sumUsage(current) - oldTotal) / oldTotal) * 100;

    let status: TrendStatus = "stable";

    if (change <= -5) {
      status = "decrease";
    } else if (change >= 5) {
      status = "increase";
    }

    return {
      id: facility.id,
      name: facility.name,
      change,
      status,
    };
  });

  const decreasingCount = insights.filter(
    (item) => item.status === "decrease",
  ).length;

  const increasingCount = insights.filter(
    (item) => item.status === "increase",
  ).length;

  const stableCount = insights.filter(
    (item) => item.status === "stable",
  ).length;

  const missingCount = insights.filter(
    (item) => item.status === "missing",
  ).length;

  const comparableInsights = insights.filter(
    (item) => item.status !== "missing",
  );

  return (
    <div className="space-y-8">
      <header>
        <PageBreadcrumb pageTitle="Energiöversikt"/>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Följ och jämför energianvändningen vid Sydvattens vattenverk och
          pumpstationer.
        </p>

        {latestPowerDate && (
          <p className="mt-2 text-xs text-gray-400">
            Senaste tillgängliga mätning: {isoDate(latestPowerDate)}
          </p>
        )}
      </header>

      <YearlyElectricityChart facilities={facilityOptions} />

      {range && (
        <DateRangePicker
          value={range}
          onChange={handleRangeChange}
          maxDate={latestPowerDate ?? undefined}
          presets={POWER_PRESETS}
        />
      )}

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SummaryCard
          title="Registrerade anläggningar"
          value={String(facilities.length)}
          description="I energiöversikten"
        />

        <SummaryCard
          title="Registrerad förbrukning"
          value={
            loading
              ? "Laddar..."
              : currentRows.length
                ? `${formatUsage(totalUsage)} GWh` // ÄNDRAT
                : "—"
          }
          description={`${period} dagar i vald period`}
        />

        <SummaryCard
          title="Förändring"
          value={
            totalChange !== null
              ? `${totalChange > 0 ? "+" : ""}${totalChange.toFixed(1)} %`
              : "—"
          }
          description={
            comparable
              ? "Jämfört med föregående period"
              : "Jämförbar historik saknas"
          }
        />
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Förbrukning över tid
            </h2>
            
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Daglig registrerad energiförbrukning
            </p>
          </div>
            
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedFacility}
              onChange={(event) => setSelectedFacility(event.target.value)}
              aria-label="Välj anläggning"
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="all">Alla anläggningar</option>

              {facilities.map((facility) => (
                <option key={facility.id} value={facility.id}>
                  {facility.name}
                </option>
              ))}
            </select>

            <ExportMenu onExportPng={exportUsagePng} />
          </div>
        </div>

        <ElectricityLineChart
          chartId={USAGE_CHART_ID}
          data={chartData}
          color={
            selectedFacility === "all"
              ? undefined
              : PLANT_COLORS[getPowerLocation(selectedFacility, "")]
          }
        />
        <DescriptionModalButton data = {electricityPeriodDescription} variant="yellow"/>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Jämför anläggningar
        </h2>

        <p className="mt-1 mb-6 text-sm text-gray-500">
          Registrerad förbrukning under vald period
        </p>

        {comparison.length === 0 ? (
          <p className="text-sm text-gray-400">
            Ingen förbrukningsdata tillgänglig.
          </p>
        ) : (
          <div className="space-y-5">
            {comparison.map(({ facility, usage }) => (
              <div key={facility.id}>
                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span className="font-medium dark:text-white">
                    {facility.name}
                  </span>

                  <span className="text-gray-500">
                    {formatUsage(usage)} GWh {/* ÄNDRAT */}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{
                      width: `${Math.max(0, (usage / maxUsage) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-5 text-xs text-gray-400">
          {comparison.length} av {facilities.length} anläggningar har mätningar
          under perioden.
        </p>
        <DescriptionModalButton data = {nodataDescription} variant="yellow"/>
      </section>
        
      <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-5 flex items-center gap-3">
          <MdElectricBolt className="size-6 text-amber-500" />

          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Insikter från energidata
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Förändring jämfört med föregående {period}-dagarsperiod
            </p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-green-200 p-4 dark:border-green-900">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
              <MdTrendingDown className="size-5" />
              <span className="text-sm font-medium">Minskningar</span>
            </div>

            <p className="mt-2 text-2xl font-bold text-green-600 dark:text-green-400">
              {decreasingCount}
            </p>
          </div>

          <div className="rounded-xl border border-red-200 p-4 dark:border-red-900">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <MdTrendingUp className="size-5" />
              <span className="text-sm font-medium">Ökningar</span>
            </div>

            <p className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400">
              {increasingCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
              <MdRemove className="size-5" />
              <span className="text-sm font-medium">Stabila</span>
            </div>

            <p className="mt-2 text-2xl font-bold text-gray-800 dark:text-white">
              {stableCount}
            </p>
          </div>
        </div>

        {comparableInsights.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Ingen anläggning har tillräcklig jämförbar historik ännu.
          </p>
        ) : (
          <div className="space-y-3">
            {comparableInsights.map((insight) => {
              const isDecrease = insight.status === "decrease";
              const isIncrease = insight.status === "increase";

              const TrendIcon = isDecrease
                ? MdTrendingDown
                : isIncrease
                  ? MdTrendingUp
                  : MdRemove;

              const colorClasses = isDecrease
                ? "text-green-600 dark:text-green-400"
                : isIncrease
                  ? "text-red-600 dark:text-red-400"
                  : "text-gray-500 dark:text-gray-400";

              const label = isDecrease
                ? "Minskad förbrukning"
                : isIncrease
                  ? "Ökad förbrukning"
                  : "Relativt stabil förbrukning";

              return (
                <div
                  key={insight.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800"
                >
                  <div className="flex items-center gap-3">
                    <div className={`shrink-0 ${colorClasses}`}>
                      <TrendIcon className="size-6" />
                    </div>

                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {insight.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {label}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-lg font-semibold tabular-nums ${colorClasses}`}
                  >
                    {insight.change !== null
                      ? `${insight.change > 0 ? "+" : ""}${insight.change.toLocaleString(
                          "sv-SE",
                          {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          },
                        )} %`
                      : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {missingCount > 0 && (
          <div className="mt-5 flex items-start gap-2 text-sm text-gray-500 dark:text-gray-400">
            <MdInfoOutline className="mt-0.5 size-5 shrink-0" />

            <p>
              {missingCount} av {facilities.length} anläggningar saknar
              tillräcklig jämförbar historik för vald period.
            </p>
          </div>
        )}

        <p className="mt-5 text-xs text-gray-400">
          Förändringar klassificeras som ökningar eller minskningar vid minst 5
          %. Mindre förändringar visas som relativt stabila.
        </p>
        <DescriptionModalButton data = {nodataDescription} variant="yellow"/>
      </section>

      <section>{/*
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Anläggningar och pumpstationer
        </h2>

        <p className="mt-2 mb-5 text-sm text-gray-500 dark:text-gray-400">
          Utforska energianvändningen vid respektive anläggning.
        </p>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {facilities.map((facility) => (
            <ElectricityConsum key={facility.id} electricityData={facility} />
          ))}
        </div> */}
      </section>
      
    </div>
  );
}


function SummaryCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>

        <MdElectricBolt className="size-5 text-gray-400" />
      </div>

      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
        {value}
      </h3>

      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}