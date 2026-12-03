import { useEffect, useMemo, useState } from "react";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import fetchAPI from "@/APIservices/APIClient";
import type { HourlyFlowRow } from "@/APIservices/APIClient";

type Props = {
  municipality: string;
  fromDate?: string; // YYYY-MM-DD
  toDate?: string; // YYYY-MM-DD
};

// Standard: senaste 3 dagarna
const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return isoDay(d);
};

const HEIGHT = 320;

export default function FlowChartMunicipality({
  municipality,
  fromDate = daysAgo(3),
  toDate = daysAgo(0),
}: Props) {
  const [data, setData] = useState<HourlyFlowRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const res = await fetchAPI.getMunicipalityHourlyAvg(
          municipality,
          fromDate,
          toDate,
        );
        if (!cancelled) setData(res.data);
      } catch (err) {
        console.error("Water flow API error:", err);
        if (!cancelled) setData([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [municipality, fromDate, toDate]);

  const rows = useMemo(
    () =>
      data
        .filter((r) => Number.isFinite(Number(r.total_sum)))
        .map((r) => ({
          x: Date.parse(r.timestamp),
          pos: Number(r.total_pos),
          neg: Number(r.total_neg),
          sum: Number(r.total_sum),
        }))
        .sort((a, b) => a.x - b.x),
    [data],
  );

  // Medel av nettoflödet under perioden, L/s
  const avgNet = rows.length
    ? rows.reduce((s, r) => s + r.sum, 0) / rows.length
    : 0;

  const series = [
    { name: "Netto", data: rows.map((r) => [r.x, r.sum]) },
    { name: "Inflöde", data: rows.map((r) => [r.x, r.pos]) },
    { name: "Utflöde", data: rows.map((r) => [r.x, r.neg]) },
  ];

  const options: ApexOptions = {
    colors: ["#465FFF", "#12B76A", "#F04438"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      type: "line",
      height: HEIGHT,
      toolbar: { show: false },
    },
    stroke: { width: [3, 2, 2], curve: "smooth" },
    dataLabels: { enabled: false },
    xaxis: {
      type: "datetime",
      labels: { datetimeUTC: false },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      title: { text: "L/s" },
      labels: {
        style: { fontSize: "11px", colors: ["#6B7280"] },
        formatter: (val: number) => val.toFixed(0),
      },
    },
    legend: { show: true, position: "top", horizontalAlign: "left" },
    grid: { yaxis: { lines: { show: true } } },
    tooltip: {
      x: { format: "d MMM HH:mm" },
      y: { formatter: (val: number) => `${val.toFixed(1)} L/s` },
    },
    noData: {
      text: loading ? "Hämtar data..." : "Ingen data tillgänglig",
    },
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 sm:p-6">
      <div className="mb-5">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Vattenflöde per timme
        </h3>

        <p className="text-sm text-gray-500 dark:text-gray-400">
          {municipality} · {fromDate} till {toDate}
        </p>

        <div className="mt-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Medel nettoflöde (inflöde minus utflöde)
          </p>
          <p className="text-2xl font-semibold text-gray-800 dark:text-white">
            {avgNet.toLocaleString("sv-SE", { maximumFractionDigits: 1 })} L/s
          </p>
        </div>
      </div>

      <div className="custom-scrollbar max-w-full overflow-x-auto">
        <div className="min-w-160">
          <Chart options={options} series={series} type="line" height={HEIGHT} />
        </div>
      </div>
    </div>
  );
}
