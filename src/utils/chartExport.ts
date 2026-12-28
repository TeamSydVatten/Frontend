import ApexCharts, { type ApexOptions } from "apexcharts";
import i18n from "i18next";
import type { ChartExportOptions, ChartTable } from "@/types/chart";
import { toLightColor } from "./chart";

// Färger från @theme (gray-800 och gray-500), bilden har alltid vit bakgrund
// så att den går att klistra in i rapporter och presentationer.
const TITLE_COLOR = "#1d2939";
const SUBTITLE_COLOR = "#667085";
const PADDING = 24;
const SCALE = 2;

// Semikolon och decimalkomma så att filen öppnas rätt i svenska Excel
const CSV_SEPARATOR = ";";

// Diagramtyper där varje värde har en etikett i stället för en x-axel
const CIRCULAR_TYPES = ["pie", "donut", "radialBar", "polarArea"];

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function download(href: string, fileName: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = fileName;
  link.click();
}

const periodFormat = new Intl.DateTimeFormat("sv-SE", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const dateFormat = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short" });
const dateTimeFormat = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short",
  timeStyle: "short",
});

/** Vald period som text i bilden, t.ex. "1 jan. 2026 – 31 mars 2026" */
export function formatPeriod(from: Date, to: Date) {
  return `${periodFormat.format(from)} – ${periodFormat.format(to)}`;
}

/** Gör om text till ett säkert filnamn, t.ex. "Malmö 2026" -> "malmo-2026" */
export function toFileName(...parts: string[]) {
  return parts
    .join("-")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

type ChartContext = {
  config: ApexOptions;
  globals: { collapsedSeriesIndices?: number[]; categoryLabels?: unknown[]; labels?: unknown[] };
};

/** Första listan som inte är tom */
function firstNonEmpty(...lists: (unknown[] | undefined)[]) {
  return lists.find((list) => list && list.length > 0) ?? [];
}

type DataPoint = number | string | null | [unknown, unknown] | { x: unknown; y: unknown };

function toNumber(value: unknown) {
  const number =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : NaN;
  // toPrecision tar bort flyttalsbrus som 0.044300950000000006
  return Number.isFinite(number) ? Number(number.toPrecision(12)) : null;
}

function splitPoint(point: DataPoint, index: number, categories: unknown[]) {
  if (Array.isArray(point)) return { x: point[0], y: point[1] };
  if (point && typeof point === "object") return { x: point.x, y: point.y };
  return { x: categories[index] ?? index + 1, y: point };
}

/**
 * Läser ut datan från ett ApexCharts-diagram som en tabell,
 * så som den visas just nu (dolda serier i legenden tas inte med).
 */
export function getChartTable(chartId: string): ChartTable | null {
  const chart = ApexCharts.getChartByID(chartId) as
    | (ApexCharts & { w?: ChartContext })
    | undefined;
  if (!chart?.w) return null;

  const { config, globals } = chart.w;
  const t = (key: string, options?: Record<string, unknown>) =>
    i18n.t(`exportMenu.table.${key}`, options);

  if (CIRCULAR_TYPES.includes(config.chart?.type ?? "")) {
    const values = (config.series ?? []) as unknown[];
    const labels = firstNonEmpty(config.labels, globals.labels);
    return {
      headers: [t("category"), t("value")],
      rows: values.map((value, index) => [String(labels[index] ?? index + 1), toNumber(value)]),
    };
  }

  const isDatetime = config.xaxis?.type === "datetime";
  // ApexCharts flyttar ibland kategorierna från config till globals
  const categories = firstNonEmpty(
    config.xaxis?.categories,
    globals.categoryLabels,
    config.labels,
  );
  const hidden = new Set(globals.collapsedSeriesIndices ?? []);
  const allSeries = (config.series ?? []) as { name?: string; data?: DataPoint[] }[];
  const series = allSeries
    .map((item, index) => ({ ...item, index }))
    .filter((item) => !hidden.has(item.index));

  // En rad per x-värde, med en kolumn per serie
  const rows = new Map<string, { x: string | number; values: (number | null)[] }>();
  series.forEach((item, column) => {
    (item.data ?? []).forEach((point, index) => {
      const { x, y } = splitPoint(point, index, categories);
      const sortKey = isDatetime ? new Date(x as string | number).getTime() : String(x);
      const key = String(sortKey);
      if (!rows.has(key)) {
        rows.set(key, { x: sortKey, values: series.map(() => null) });
      }
      rows.get(key)!.values[column] = toNumber(y);
    });
  });

  let entries = [...rows.values()];
  if (isDatetime) {
    entries = entries.sort((a, b) => (a.x as number) - (b.x as number));
    // Har alla punkter samma klockslag är det data per dag, då räcker datumet
    const timeOfDay = (entry: { x: string | number }) =>
      new Date(entry.x).toTimeString().slice(0, 5);
    const hasTime = new Set(entries.map(timeOfDay)).size > 1;
    const format = hasTime ? dateTimeFormat : dateFormat;
    entries = entries.map((entry) => ({ ...entry, x: format.format(new Date(entry.x)) }));
  }

  return {
    headers: [
      isDatetime ? t("date") : t("category"),
      ...series.map((item) => item.name ?? t("series", { number: item.index + 1 })),
    ],
    rows: entries.map((entry) => [entry.x, ...entry.values]),
  };
}

/** Diagrammet som bild med rubrik och period överst, på vit bakgrund */
async function renderChartCanvas({ chartId, title, subtitle }: ChartExportOptions) {
  // Bilden har vit bakgrund, så mörka lägets ljusa grå byts ut medan bilden skapas
  const isDark = document.documentElement.classList.contains("dark");
  const chart = ApexCharts.getChartByID(chartId) as { w?: { config: { colors?: string[] } } } | undefined;
  const colors = chart?.w?.config.colors ?? [];
  const lightColors = isDark ? colors.map(toLightColor) : colors;
  const swapColors = lightColors.some((color, i) => color !== colors[i]);

  if (swapColors) await ApexCharts.exec(chartId, "updateOptions", { colors: lightColors }, false, false);
  const result = await ApexCharts.exec(chartId, "dataURI", { scale: SCALE });
  if (swapColors) await ApexCharts.exec(chartId, "updateOptions", { colors }, false, false);
  if (!result || !("imgURI" in result)) return null;

  const chartImage = await loadImage(result.imgURI);

  const headerHeight = (subtitle ? 64 : 40) * SCALE;
  const canvas = document.createElement("canvas");
  canvas.width = chartImage.width + PADDING * 2 * SCALE;
  canvas.height = chartImage.height + headerHeight + PADDING * 2 * SCALE;

  const context = canvas.getContext("2d");
  if (!context) return null;

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.textBaseline = "top";
  context.fillStyle = TITLE_COLOR;
  context.font = `600 ${18 * SCALE}px Outfit, sans-serif`;
  context.fillText(title, PADDING * SCALE, PADDING * SCALE);

  if (subtitle) {
    context.fillStyle = SUBTITLE_COLOR;
    context.font = `${14 * SCALE}px Outfit, sans-serif`;
    context.fillText(subtitle, PADDING * SCALE, (PADDING + 28) * SCALE);
  }

  context.drawImage(chartImage, PADDING * SCALE, PADDING * SCALE + headerHeight);
  return canvas;
}

/**
 * Sparar diagrammet som PNG, så som det visas just nu (vald period och filter),
 * med rubrik och period överst i bilden.
 */
export async function exportChartPng(options: ChartExportOptions) {
  const canvas = await renderChartCanvas(options);
  if (canvas) download(canvas.toDataURL("image/png"), `${options.fileName}.png`);
}

/** Sparar bilden av diagrammet i en liggande A4-PDF */
export async function exportChartPdf(options: ChartExportOptions) {
  const canvas = await renderChartCanvas(options);
  if (!canvas) return;

  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const margin = 10;
  const maxWidth = pdf.internal.pageSize.getWidth() - margin * 2;
  const maxHeight = pdf.internal.pageSize.getHeight() - margin * 2;
  const scale = Math.min(maxWidth / canvas.width, maxHeight / canvas.height);

  // JPEG ger en mycket mindre fil än PNG, bakgrunden är ändå vit
  pdf.addImage(
    canvas.toDataURL("image/jpeg", 0.92),
    "JPEG",
    margin,
    margin,
    canvas.width * scale,
    canvas.height * scale,
  );
  pdf.save(`${options.fileName}.pdf`);
}

function toCsvCell(value: string | number | null) {
  if (value === null) return "";
  const text = typeof value === "number" ? String(value).replace(".", ",") : value;
  return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Sparar diagrammets data som CSV */
export function exportChartCsv({ chartId, fileName }: ChartExportOptions) {
  const table = getChartTable(chartId);
  if (!table) return;

  const lines = [table.headers, ...table.rows].map((row) =>
    row.map(toCsvCell).join(CSV_SEPARATOR),
  );
  // BOM gör att Excel läser å, ä och ö rätt
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  download(url, `${fileName}.csv`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Sparar diagrammets data som Excel-fil, med rubrik och period överst */
export async function exportChartExcel({ chartId, title, subtitle, fileName }: ChartExportOptions) {
  const table = getChartTable(chartId);
  if (!table) return;

  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  await writeXlsxFile(
    [
      [{ value: title, fontWeight: "bold", fontSize: 14 }],
      [subtitle ?? null],
      [],
      table.headers.map((header) => ({ value: header, fontWeight: "bold" as const })),
      ...table.rows,
    ],
    {
      sheet: "Data",
      columns: table.headers.map((_, index) => ({ width: index === 0 ? 20 : 16 })),
    },
  ).toFile(`${fileName}.xlsx`);
}
