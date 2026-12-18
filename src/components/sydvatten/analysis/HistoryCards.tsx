import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoArrowDown, IoArrowUp } from "react-icons/io5";
import { formatNumber } from "@/utils/production";
import { fetchPeriodTotal, yearsBack } from "./analysisData";
import { kpiOptionById, placeName, sourceKey } from "./kpiOptions";
import type { AnalysisSelection, KpiId } from "@/types/analysis";

// Index 0 = vald period, 1 = året innan, osv. null = ingen data det året
type YearValues = (number | null)[];

const decimals = (id: KpiId) => (id === "waterLevel" ? 2 : 0);

function Change({ id, value, previous }: { id: KpiId; value: number | null; previous: number | null }) {
  if (value === null || previous === null || previous === 0) return null;
  const up = value >= previous;

  // Vattennivån ändras bara några cm, så där visas skillnaden i meter i stället för procent
  const text =
    id === "waterLevel"
      ? `${formatNumber(Math.abs(value - previous), 2)} m`
      : `${formatNumber(Math.abs(((value - previous) / previous) * 100), 1)} %`;

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-sm font-medium ${
        up ? "text-success-600 dark:text-success-500" : "text-error-600 dark:text-error-500"
      }`}
    >
      {up ? <IoArrowUp /> : <IoArrowDown />}
      {text}
    </span>
  );
}

export default function HistoryCards({ selection }: { selection: AnalysisSelection }) {
  const { t } = useTranslation();
  const [result, setResult] = useState<{ key: string; data: Record<string, YearValues> } | null>(null);

  const sources = selection.sources.filter((source) => source !== null);
  const sourcesKey = sources.map(sourceKey).join(",");
  const { from, to } = selection.period;
  const { enabled, years } = selection.historical;
  // Året innan behövs alltid för procenten, fler år bara om historiken är på
  const yearCount = enabled ? years : 1;
  const key = `${sourcesKey}|${from}|${to}|${yearCount}`;

  useEffect(() => {
    let cancelled = false;
    const keys = sourcesKey ? sourcesKey.split(",") : [];

    Promise.all(
      keys.map((key) => {
        const [kpi, place] = key.split(":");
        return Promise.all(
          Array.from({ length: yearCount + 1 }, (_, n) =>
            fetchPeriodTotal({ kpi: kpi as KpiId, place }, yearsBack(from, n), yearsBack(to, n)).catch(
              () => null,
            ),
          ),
        );
      }),
    ).then((values) => {
      if (cancelled) return;
      const data: Record<string, YearValues> = {};
      keys.forEach((key, i) => (data[key] = values[i]));
      setResult({ key: `${sourcesKey}|${from}|${to}|${yearCount}`, data });
    });

    return () => {
      cancelled = true;
    };
  }, [sourcesKey, from, to, yearCount]);

  if (sources.length === 0) return null;

  const loading = result?.key !== key;
  const data = result?.data ?? {};

  // "2024", eller "2024–2025" om perioden går över ett årsskifte
  const yearLabel = (n: number) => {
    const start = Number(from.slice(0, 4)) - n;
    const end = Number(to.slice(0, 4)) - n;
    return start === end ? String(start) : `${start}–${end}`;
  };

  return (
    <div
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}
    >
      {sources.map((source) => {
        const id = source.kpi;
        const option = kpiOptionById[id];
        const values = data[sourceKey(source)] ?? [];
        const current = values[0] ?? null;

        return (
          <div
            key={sourceKey(source)}
            className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
          >
            <div className="mb-2 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span className="text-lg">{option.icon}</span>
              {t(option.labelKey)}, {placeName(t, id, source.place)}
            </div>

            {current === null ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {loading ? t("analysis.chart.loading") : t("analysis.chart.noData")}
              </p>
            ) : (
              <>
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-semibold text-gray-800 dark:text-white/90">
                    {formatNumber(current, decimals(id))} {option.unit}
                  </span>
                  <Change id={id} value={current} previous={values[1] ?? null} />
                </div>
                <p className="text-theme-xs text-gray-500 dark:text-gray-400">
                  {t("analysis.history.vsLastYear")}
                </p>
              </>
            )}

            {enabled && values.slice(1).some((value) => value !== null) && (
              <ul className="mt-4 space-y-1.5 border-t border-gray-100 pt-3 dark:border-gray-800">
                {values.slice(1).map((value, i) => {
                  const n = i + 1;
                  // År utan data visas inte
                  if (value === null) return null;
                  return (
                    <li key={n} className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-gray-500 dark:text-gray-400">{yearLabel(n)}</span>
                      <span className="flex items-center gap-3">
                        <span className="text-gray-800 dark:text-white/90">
                          {formatNumber(value, decimals(id))} {option.unit}
                        </span>
                        <Change id={id} value={value} previous={values[n + 1] ?? null} />
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
