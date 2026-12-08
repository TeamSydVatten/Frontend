import { test, expect, type Locator, type Page } from '@playwright/test';
import { readFile } from 'fs/promises';

/**
 * Tests for the export button in the charts (issue #21).
 *
 * Every chart has an "Exportera" button with a menu. PNG works and saves the
 * chart with a title and the current choice (period, plant or year). CSV,
 * Excel and PDF are only shown as "Kommer snart" for now.
 *
 * The tests run against the real backend (started by playwright.config.ts),
 * so they check behaviour and file names rather than exact values.
 */

test.use({ locale: 'sv-SE' });

const MAIN = 'main';

// The backend answers one request at a time, and the production page fetches
// several years of data. The tests in this file therefore run one after the
// other, and the checks that wait for data get a longer timeout.
const DATA = { timeout: 30_000 };
test.describe.configure({ mode: 'default', timeout: 90_000 });

const exportButtons = (page: Page) =>
  page.locator(MAIN).getByRole('button', { name: 'Exportera' });

/** The card that holds a chart, found by its heading */
const card = (page: Page, title: string) =>
  page.locator('.rounded-2xl', { has: page.getByRole('heading', { name: title, exact: true }) });

/** Opens the menu on one export button, picks PNG and returns the download */
async function exportPng(page: Page, button: Locator) {
  await button.click();
  const download = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: 'Bild (PNG)' }).click();
  return download;
}

/** The first bytes of every PNG file */
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];

/**
 * Test 1: Every chart on Produktionsöversikt has an export button.
 * Waits for the charts and counts the buttons.
 * Pass: all six charts got the button.
 * Fail: a chart lost its ChartExportMenu, or the page did not load data.
 */
test('Alla sex diagram på produktionsöversikten har en exportknapp', async ({ page }) => {
  await page.goto('/production');

  await expect(exportButtons(page)).toHaveCount(6, DATA);
});

/**
 * Test 2: The other pages with charts also have the button.
 * Opens each page and checks that at least one export button shows up.
 * Pass: the lakes, the analysis view, the municipality page and Energiöversikt
 * all have the button.
 * Fail: the button is missing on one of the pages.
 * Note: the population chart only shows the button when it has data, so the
 * municipality page needs a running backend.
 */
for (const path of ['/vomb', '/ringsjon', '/bolmen', '/analysvy', '/specificMunicipality', '/elOverview']) {
  test(`${path} har en exportknapp`, async ({ page }) => {
    await page.goto(path);

    await expect(exportButtons(page).first()).toBeVisible(DATA);
  });
}

/**
 * Test 3: The menu shows all formats, and only PNG can be picked.
 * Opens the menu on the lake page and checks the four formats.
 * Pass: PNG is enabled, CSV, Excel and PDF are disabled with "Kommer snart".
 * Fail: a format is missing, or a format without a function can be clicked.
 */
test('Menyn visar alla format och bara PNG går att välja', async ({ page }) => {
  await page.goto('/vomb');
  await exportButtons(page).first().click(DATA);

  await expect(page.getByRole('menuitem', { name: 'Bild (PNG)' })).toBeEnabled();
  for (const format of ['CSV', 'Excel', 'PDF']) {
    const item = page.getByRole('menuitem', { name: new RegExp(`^${format}`) });
    await expect(item).toBeDisabled();
    await expect(item).toContainText('Kommer snart');
  }
});

/**
 * Test 4: PNG downloads a real image named after the lake and the period.
 * Exports the lake chart and checks the file name and the first bytes.
 * Pass: the file is a PNG called e.g. vomb-2026-11-10-2026-12-05.png.
 * Fail: nothing is downloaded, the name is missing the period, or the file is
 * not a PNG (e.g. ApexCharts could not find the chart by its id).
 */
test('PNG laddas ner som bild med sjön och perioden i filnamnet', async ({ page }) => {
  await page.goto('/vomb');

  const download = await exportPng(page, exportButtons(page).first());

  expect(download.suggestedFilename()).toMatch(/^vomb-\d{4}-\d{2}-\d{2}-\d{4}-\d{2}-\d{2}\.png$/);
  const file = await readFile(await download.path());
  expect([...file.subarray(0, 4)]).toEqual(PNG_SIGNATURE);
});

/**
 * Test 5: The menu closes after the export.
 * Pass: the menu is hidden again once PNG is picked.
 * Fail: the menu stays open over the chart.
 */
test('Menyn stängs efter export', async ({ page }) => {
  await page.goto('/vomb');

  await exportPng(page, exportButtons(page).first());

  await expect(page.getByRole('menuitem', { name: 'Bild (PNG)' })).toBeHidden();
});

/**
 * Test 6: The file follows what is chosen in the chart.
 * Picks Vombverket in "Produktion per säsong" and exports.
 * Pass: the file name changes from "alla-verk" to "vombverket".
 * Fail: the export ignores the choice and always saves the default view.
 */
test('Filen följer valt verk i diagrammet', async ({ page }) => {
  await page.goto('/production');
  const season = card(page, 'Produktion per säsong');
  await expect(season.getByRole('button', { name: 'Exportera' })).toBeVisible(DATA);

  const before = await exportPng(page, season.getByRole('button', { name: 'Exportera' }));
  expect(before.suggestedFilename()).toBe('produktion-per-sasong-alla-verk.png');

  await season.getByRole('combobox').selectOption('Vombverket');
  const after = await exportPng(page, season.getByRole('button', { name: 'Exportera' }));
  expect(after.suggestedFilename()).toBe('produktion-per-sasong-vombverket.png');
});

/**
 * Test 7: Each chart on Produktionsöversikt exports its own file.
 * Exports all six charts and checks that the names are different.
 * Pass: every chart has its own chart.id and file name.
 * Fail: two charts share an id, so one of them exports the other chart.
 */
test('Varje diagram på produktionsöversikten exporterar sin egen fil', async ({ page }) => {
  await page.goto('/production');
  await expect(exportButtons(page)).toHaveCount(6, DATA);

  const names: string[] = [];
  for (const button of await exportButtons(page).all()) {
    names.push((await exportPng(page, button)).suggestedFilename());
  }

  expect(new Set(names).size).toBe(6);
});
