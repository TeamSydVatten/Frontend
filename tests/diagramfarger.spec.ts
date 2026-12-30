import { test, expect, type Page } from '@playwright/test';

/**
 * Tests for the shared chart theme (issue #14).
 *
 * The same kind of value has the same color on every page, older years are
 * grey and the current year is not, in both light and dark mode. The colors
 * are read from the legend, where ApexCharts draws one marker per series.
 *
 * The tests run against the real backend and check colors, not numbers.
 */

const ELECTRICITY = '#f79009';
const PRODUCTION = '#039855';
const PRECIPITATION = '#0ba5ec';
const TEMPERATURE = '#d92d20';
const BOLMEN = '#7a5af8';

// From oldest to latest, the last four are used when four older years are shown
const HISTORY = {
  light: ['#d0d5dd', '#98a2b3', '#667085', '#475467'],
  dark: ['#475467', '#667085', '#98a2b3', '#d0d5dd'],
};

test.use({ locale: 'sv-SE' });
test.describe.configure({ mode: 'default', timeout: 90_000 });

const setTheme = (page: Page, theme: 'light' | 'dark') =>
  page.addInitScript((value) => localStorage.setItem('theme', value), theme);

/** Legend of one chart as { series name: color } */
const legendColors = (page: Page, chart: string) =>
  page.locator(chart).first().evaluate((element) =>
    Object.fromEntries(
      [...element.querySelectorAll('.apexcharts-legend-series')].map((item) => [
        item.querySelector('.apexcharts-legend-text')?.textContent?.trim(),
        item.querySelector('.apexcharts-legend-marker path')?.getAttribute('fill')?.toLowerCase(),
      ]),
    ),
  );

/**
 * Test 1: Each metric in the analysis chart has its own fixed color.
 * Pass: electricity, production, precipitation and water level have the shared colors.
 * Fail: the color depends on which box the metric is chosen in.
 */
test('mätvärdena i analysvyn har sina fasta färger', async ({ page }) => {
  await page.goto('/analysvy');
  await expect.poll(() => legendColors(page, '#apexchartsanalysis-chart')).toEqual({
    'Elförbrukning, Alla anläggningar (kWh)': ELECTRICITY,
    'Vattenproduktion, Alla verk (m³)': PRODUCTION,
    'Nederbörd, Bolmen (mm)': PRECIPITATION,
    'Vattennivå, Bolmen (m)': BOLMEN,
  });
});

/**
 * Test 2: The same metric for two places can be told apart.
 * Chooses precipitation in box 5 as well, for another lake.
 * Pass: the two series have different colors, the first keeps the shared one.
 * Fail: both lakes get the same color.
 */
test('samma mätvärde för två sjöar får olika nyanser', async ({ page }) => {
  await page.goto('/analysvy');
  await page.getByLabel('Datakälla 5', { exact: true }).selectOption('precipitation');

  const precipitation = async () => {
    const colors = await legendColors(page, '#apexchartsanalysis-chart');
    return Object.keys(colors).filter((name) => name.startsWith('Nederbörd')).map((name) => colors[name]);
  };
  await expect.poll(async () => (await precipitation()).length).toBe(2);
  const [first, second] = await precipitation();
  expect(first).toBe(PRECIPITATION);
  expect(second).not.toBe(first);
});

/**
 * Test 3: The lake page uses the same colors as the analysis chart.
 * Pass: water level, precipitation and temperature have the shared colors.
 * Fail: precipitation has one color on the lake page and another in the analysis.
 */
test('sjösidan använder samma färger som analysvyn', async ({ page }) => {
  await page.goto('/bolmen');
  await expect.poll(() => legendColors(page, '#apexchartslake-bolmen')).toEqual({
    'Vattennivå': BOLMEN,
    'Nederbörd': PRECIPITATION,
    'Temperatur': TEMPERATURE,
  });
});

for (const theme of ['light', 'dark'] as const) {
  const mode = theme === 'light' ? 'ljust' : 'mörkt';

  /**
   * Test 4 and 5: Older years are grey in the year comparison for a lake.
   * Turns on "Visa årsjämförelse" and reads the temperature chart.
   * Pass: four different greys from oldest to latest, then the color of the
   * metric for the chosen year.
   * Fail: the older years share one grey, or the chosen year is grey.
   */
  test(`sjöns årsjämförelse har grå historik i ${mode} läge`, async ({ page }) => {
    await setTheme(page, theme);
    await page.goto('/bolmen');
    await page.getByRole('switch', { name: 'Visa årsjämförelse' }).click();

    const chart = '.apexcharts-canvas:not(#apexchartslake-bolmen)';
    await expect
      .poll(async () => Object.values(await legendColors(page, chart)))
      .toEqual([...HISTORY[theme], TEMPERATURE]);
  });

  /**
   * Test 6 and 7: The year comparison for production looks the same.
   * Pass: the latest four older years have the same greys as on the lake page
   * and the latest year has the color of production.
   * Fail: the two comparisons use different colors.
   */
  test(`produktionens årsjämförelse har grå historik i ${mode} läge`, async ({ page }) => {
    await setTheme(page, theme);
    await page.goto('/production');

    await expect
      .poll(
        async () => {
          const chart = page.locator('#apexchartsproduction-year-comparison');
          if ((await chart.count()) === 0) return [];
          return Object.values(await legendColors(page, '#apexchartsproduction-year-comparison')).slice(-5);
        },
        { timeout: 60_000 },
      )
      .toEqual([...HISTORY[theme], PRODUCTION]);
  });
}
