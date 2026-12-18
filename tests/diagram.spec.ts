import { test, expect, type Page } from '@playwright/test';

/**
 * Tests for the chart under the KPI selector on /analysvy (issue #11).
 *
 * The chart shows one series per chosen data source, one value per month for
 * the chosen period. The tests run against the real backend and check what is
 * drawn (series, chart type, months), not exact numbers.
 *
 * ApexCharts puts the chart in an element with id "apexcharts" + chart id,
 * here "apexchartsanalysis-chart".
 */

const DEFAULT_SERIES = [
  'Elförbrukning, Alla anläggningar (kWh)',
  'Vattenproduktion, Alla verk (m³)',
  'Nederbörd, Bolmen (mm)',
  'Vattennivå, Bolmen (m)',
];

const chart = (page: Page) => page.locator('#apexchartsanalysis-chart');

const sourceSelect = (page: Page, position: number) =>
  page.getByLabel(`Datakälla ${position}`, { exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto('/analysvy');
  await expect(chart(page)).toBeVisible();
});

/**
 * Test 1: The chart shows one series per chosen source.
 * Reads the legend for the default choices.
 * Pass: the legend has the four default sources with their units.
 * Fail: a source is missing, or the chart does not follow the selector.
 */
test('diagrammet visar en serie per vald datakälla', async ({ page }) => {
  await expect(chart(page).locator('.apexcharts-legend-text')).toHaveText(DEFAULT_SERIES);
});

/**
 * Test 2: A new source in the selector is added to the chart.
 * Chooses "Befolkning" in the empty box 5.
 * Pass: the legend gets a fifth series, "Befolkning (invånare)".
 * Fail: the chart does not update when the selection changes.
 */
test('en ny datakälla läggs till i diagrammet', async ({ page }) => {
  await sourceSelect(page, 5).selectOption('population');

  const legend = chart(page).locator('.apexcharts-legend-text');
  await expect(legend).toHaveCount(5);
  await expect(legend.last()).toHaveText('Befolkning, Alla kommuner (invånare)');
});

/**
 * Test 3: The x-axis shows every month in the period.
 * The default period is 2025-01-01 – 2025-12-31.
 * Pass: there are twelve labels, from "jan 2025" to "dec 2025".
 * Fail: months are missing, or the axis does not follow the period.
 */
test('x-axeln visar alla månader i perioden', async ({ page }) => {
  const labels = chart(page).locator('.apexcharts-xaxis-label');

  await expect(labels).toHaveCount(12);
  await expect(labels.first()).toHaveText('jan 2025');
  await expect(labels.last()).toHaveText('dec 2025');
});

/**
 * Test 4: The buttons switch between line, bar and area.
 * Clicks each button and checks what kind of series ApexCharts draws.
 * Pass: each button draws the matching type.
 * Fail: the chart keeps the old type, or crashes. The bar chart crashed
 * before because of a tooltip setting, so this test also covers that.
 */
test('diagramtypen kan bytas mellan linje, stapel och area', async ({ page }) => {
  await expect(chart(page).locator('.apexcharts-line-series')).toBeVisible();

  await page.getByRole('button', { name: 'Stapeldiagram' }).click();
  await expect(chart(page).locator('.apexcharts-bar-series')).toBeVisible();

  await page.getByRole('button', { name: 'Area' }).click();
  await expect(chart(page).locator('.apexcharts-area-series')).toBeVisible();

  await page.getByRole('button', { name: 'Linjediagram' }).click();
  await expect(chart(page).locator('.apexcharts-line-series')).toBeVisible();
});

/**
 * Test 5: With no sources the chart is replaced by a message.
 * Clears the four default boxes.
 * Pass: the chart is gone and the page asks the user to choose a source.
 * Fail: an empty chart is shown without explanation.
 */
test('utan datakällor visas ett meddelande i stället för diagrammet', async ({ page }) => {
  for (const position of [1, 2, 3, 4]) {
    await sourceSelect(page, position).selectOption('');
  }

  await expect(page.getByText('Välj minst en datakälla ovanför')).toBeVisible();
  await expect(chart(page)).toHaveCount(0);
});
