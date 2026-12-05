import ApexCharts from "apexcharts";

export interface ChartPngOptions {
  /** Samma id som ligger i diagrammets options.chart.id */
  chartId: string;
  /** Rubrik överst i bilden, t.ex. "Vattenflöde över tid" */
  title: string;
  /** Rad under rubriken, t.ex. kommun och vald period */
  subtitle?: string;
  /** Filnamn utan .png */
  fileName: string;
}

// Färger från @theme (gray-800 och gray-500), bilden har alltid vit bakgrund
// så att den går att klistra in i rapporter och presentationer.
const TITLE_COLOR = "#1d2939";
const SUBTITLE_COLOR = "#667085";
const PADDING = 24;
const SCALE = 2;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

const periodFormat = new Intl.DateTimeFormat("sv-SE", {
  day: "numeric",
  month: "short",
  year: "numeric",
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

/**
 * Sparar diagrammet som PNG, så som det visas just nu (vald period och filter),
 * med rubrik och period överst i bilden.
 */
export async function exportChartPng({ chartId, title, subtitle, fileName }: ChartPngOptions) {
  const result = await ApexCharts.exec(chartId, "dataURI", { scale: SCALE });
  if (!result || !("imgURI" in result)) return;

  const chartImage = await loadImage(result.imgURI);

  const headerHeight = (subtitle ? 64 : 40) * SCALE;
  const canvas = document.createElement("canvas");
  canvas.width = chartImage.width + PADDING * 2 * SCALE;
  canvas.height = chartImage.height + headerHeight + PADDING * 2 * SCALE;

  const context = canvas.getContext("2d");
  if (!context) return;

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

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `${fileName}.png`;
  link.click();
}
