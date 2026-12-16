import { test, expect, type Page } from '@playwright/test';

/**
 * Tests for the date range picker (issue #22) on Energiöversikt (/elOverview).
 *
 * The tests run against the real backend (started by playwright.config.ts)
 * and read whatever data the local database has, so they check behaviour
 * (the period changes, values render) rather than exact numbers.
 *
 * The calendar uses the browser locale, so the tests run in Swedish to get
 * stable labels ("30 dagar", Swedish month and day names).
 */

test.use({ locale: 'sv-SE' });

const MAIN = 'main';

/** The picker button, e.g. "24 sep. 2026 – 30 sep. 2026" */
const pickerButton = (page: Page) =>
  page.locator(MAIN).getByRole('button', { name: /\d{4} – .*\d{4}/ });

/** Opens the picker and waits for the calendar */
async function openPicker(page: Page) {
  await pickerButton(page).click();
  await expect(page.getByRole('dialog')).toBeVisible();
}

/**
 * Test 1: Energiöversikt shows the date picker with 7 days as default.
 * Waits for the picker button and the summary card for the period.
 * Pass: the picker replaced the old 7/30 buttons and starts on the last week
 * that has data.
 * Fail: the picker is missing, or the page could not find the latest data.
 * Note: the default ends on the last day with data, not today, since the data
 * does not always reach today.
 */
test('Energiöversikt visar datumväljaren med 7 dagar som standard', async ({ page }) => {
  await page.goto('/elOverview');

  await expect(pickerButton(page)).toBeVisible();
  await expect(page.locator(MAIN)).toContainText('7 dagar i vald period');
  await expect(page.locator(MAIN)).toContainText(/\d[\d\s]*,\d kWh/);
});

/**
 * Test 2: The picker opens with presets and a calendar.
 * Clicks the picker button and checks the presets and the calendar grid.
 * Pass: the shadcn popover and RangeCalendar render.
 * Fail: the popover does not open (missing react-aria-components or shadcn
 * files), or the presets are missing.
 */
test('Datumväljaren öppnas med snabbval och kalender', async ({ page }) => {
  await page.goto('/elOverview');
  await openPicker(page);

  const dialog = page.getByRole('dialog');
  for (const label of ['7 dagar', '30 dagar', '90 dagar', '1 år']) {
    await expect(dialog.getByRole('button', { name: label })).toBeVisible();
  }
  await expect(dialog.getByRole('grid').first()).toBeVisible();
});

/**
 * Test 3: A preset changes the period.
 * Picks "30 dagar" and checks that the summary card follows.
 * Pass: the preset updates the period and new data is fetched.
 * Fail: the picker does not report the new range to the page.
 */
test('Snabbvalet 30 dagar ändrar perioden', async ({ page }) => {
  await page.goto('/elOverview');
  await expect(page.locator(MAIN)).toContainText('7 dagar i vald period');

  await openPicker(page);
  await page.getByRole('dialog').getByRole('button', { name: '30 dagar' }).click();

  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator(MAIN)).toContainText('30 dagar i vald period');
});

/**
 * Test 4: A custom range can be picked with two clicks.
 * Clicks the first and tenth selectable day in the last month and checks
 * that the period becomes 10 days.
 * Pass: start and end day are picked and the popover closes.
 * Fail: the range selection or the conversion to dates is broken.
 * Note: uses selectable days in the last visible month instead of fixed
 * dates, so the test does not depend on exactly which dates have data.
 */
test('Egen period kan väljas med två klick', async ({ page }) => {
  await page.goto('/elOverview');
  await openPicker(page);

  const lastMonth = page.getByRole('dialog').getByRole('grid').last();
  const days = lastMonth.locator('[role="gridcell"] [role="button"]:not([aria-disabled="true"])');

  await days.nth(0).click();
  await days.nth(9).click();

  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator(MAIN)).toContainText('10 dagar i vald period');
});

/**
 * Test 5: Energiöversikt only fetches the chosen period.
 * Records the power calls and checks that they ask for daily sums, and that no
 * call covers more than 31 days. The page searches for the latest data 30 days
 * at a time, and then fetches the period and the one before it (14 days).
 * Pass: the page asks the backend for short periods only.
 * Fail: the page fetches hourly values or all years at once, which makes it
 * slow with the five years of data.
 */
test('Energiöversikt hämtar bara vald period, inte all eldata', async ({ page }) => {
  const calls: URL[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.port === '8000' && url.pathname.startsWith('/power/')) calls.push(url);
  });

  await page.goto('/elOverview');
  await expect(page.locator(MAIN)).toContainText('7 dagar i vald period');
  await expect(page.locator(MAIN)).toContainText(/kWh/);

  expect(calls.length).toBeGreaterThan(0);
  for (const url of calls) {
    expect(url.pathname).toMatch(/\/period\/daily\/sum$/);

    const from = Date.parse(url.searchParams.get('from_date') ?? '');
    const to = Date.parse(url.searchParams.get('to_date') ?? '');
    expect((to - from) / 86_400_000).toBeLessThanOrEqual(31);
  }
});
