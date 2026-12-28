import type { ApexOptions } from "apexcharts";
import type { Theme } from "@/context/ThemeContext";
import type { KpiId } from "@/types/analysis";

// Settings shared by all charts on the production page.
export const BASE_OPTIONS: ApexOptions = {
  chart: {
    fontFamily: "Outfit, sans-serif",
    toolbar: { show: false },
    zoom: { enabled: false },
  },
  dataLabels: { enabled: false },
  legend: { position: "top", horizontalAlign: "left" },
  grid: { borderColor: "#e4e7ec" },
};

// Same look for every dropdown on the production page.
export const SELECT_CLASS =
  "rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

// Chart colors. Hex values from the @theme palette in index.css.
//
// - A chart that compares plants or lakes uses the color of the place.
// - Other charts use the color of what is measured, the same on every page.
// - Grey always means history: older years, trend lines and forecasts.

export const ELECTRICITY_COLOR = "#f79009"; // warning-500
export const ELECTRICITY_PARTIAL_COLOR = "#fec84b"; // warning-300, year not finished
export const PRODUCTION_COLOR = "#039855"; // success-600
export const DELIVERY_COLOR = "#465fff"; // brand-500
export const DELIVERY_MUTED_COLOR = "#9cb9ff"; // brand-300, not selected
export const PRECIPITATION_COLOR = "#0ba5ec"; // blue-light-500
export const TEMPERATURE_COLOR = "#d92d20"; // error-600
export const WATER_LEVEL_COLOR = "#7a5af8"; // theme-purple-500
export const POPULATION_COLOR = "#ee46bc"; // theme-pink-500
export const GOAL_COLOR = "#12b76a"; // success-500

export const PLANT_COLORS: Record<string, string> = {
  Vombverket: "#465fff", // brand-500
  Ringsjöverket: "#f79009", // warning-500
  "Alla verk": PRODUCTION_COLOR,
};

// Each lake gets the color of the plant it supplies. Bolmen has no plant
// of its own in the dashboard, so it gets purple.
export const LAKE_COLORS = {
  vomb: PLANT_COLORS.Vombverket,
  ringsjon: PLANT_COLORS["Ringsjöverket"],
  bolmen: "#7a5af8", // theme-purple-500
};

// The analysis chart can show the same metric for several places. They keep the
// hue of the metric and differ in shade.
const METRIC_SHADES: Record<KpiId, string[]> = {
  electricity: [ELECTRICITY_COLOR, "#b54708", "#fedf89"], // warning-500, 700, 200
  waterProduction: [PRODUCTION_COLOR, "#32d583", "#a6f4c5"], // success-600, 400, 200
  precipitation: [PRECIPITATION_COLOR, "#026aa2", "#7cd4fd"], // blue-light-500, 700, 300
  waterLevel: [WATER_LEVEL_COLOR, "#bdb4fe", "#9f1ab1"], // theme-purple-500, lighter, darker
  population: [POPULATION_COLOR, "#ba1068", "#faa7e0"], // theme-pink-500, darker, lighter
};

/** Color for the nth place with the same metric, n starts at 0. */
export function metricColor(kpi: KpiId, n = 0): string {
  const shades = METRIC_SHADES[kpi];
  return shades[n % shades.length];
}

// Older years from oldest to latest. The latest has the strongest contrast to
// the background, so the order is reversed in dark mode.
const HISTORY_COLORS: Record<Theme, string[]> = {
  light: ["#e4e7ec", "#d0d5dd", "#98a2b3", "#667085", "#475467"], // gray-200 to gray-600
  dark: ["#344054", "#475467", "#667085", "#98a2b3", "#d0d5dd"], // gray-700 to gray-300
};

/**
 * Color for one year in a year or season comparison.
 *
 * Years are sorted from oldest to latest. The last one is the current year and
 * gets the color of what is measured, the others get grey.
 */
export function yearColor(
  index: number,
  count: number,
  theme: Theme,
  currentColor: string,
): string {
  if (index === count - 1) return currentColor;
  const colors = HISTORY_COLORS[theme];
  return colors[Math.max(colors.length - (count - 1 - index), 0)];
}

// Trend line and forecast next to the actual values
export const TREND_COLORS: Record<Theme, { trend: string; forecast: string }> = {
  light: { trend: "#344054", forecast: "#98a2b3" }, // gray-700, gray-400
  dark: { trend: "#d0d5dd", forecast: "#98a2b3" }, // gray-300, gray-400
};

/** Exported images are always white, so dark mode greys are swapped for the light ones. */
export function toLightColor(color: string): string {
  const index = HISTORY_COLORS.dark.indexOf(color);
  return index === -1 ? color : HISTORY_COLORS.light[index];
}
