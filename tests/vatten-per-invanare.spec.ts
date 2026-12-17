import { test, expect, type Page } from '@playwright/test';

/**
 * Tests for the card "Vatten per invånare" on /waterUsagePage.
 *
 * The card shows liters per inhabitant and day per year, with trend, forecast
 * and the goal of 100 L for 2040. The values are calculated on 70 % of the
 * flow (the households' share).
 *
 * Bjuv is below the goal and Malmö above it, which is used in test 3.
 */

// Hämtar mycket data, kör testerna en i taget så backend inte blir överbelastad
test.describe.configure({ mode: 'default' });

function card(page: Page) {
  return page
    .locator('div.rounded-2xl')
    .filter({ has: page.getByRole('heading', { name: 'Vatten per invånare' }) })
    .last();
}

async function openMunicipality(page: Page, name: string) {
  await page.goto('/waterUsagePage');
  await page
    .locator('select', { has: page.locator('option', { hasText: 'Bjuv' }) })
    .selectOption(name);
  await expect(card(page)).toContainText(`${name} · liter per invånare och dygn`, { timeout: 30_000 });
}

/**
 * Test 1: The card shows the four stat boxes.
 * Pass: latest year, change, forecast and goal are all rendered with values.
 * Fail: the data did not load or the stat boxes are missing.
 */
test('Kortet visar senaste år, förändring, prognos och mål', async ({ page }) => {
  await openMunicipality(page, 'Malmö');
  const box = card(page);

  await expect(box).toContainText(/Senaste hela året \(\d{4}\)\s*\d+ liter/);
  await expect(box).toContainText(/Förändring sedan \d{4}\s*[+−-]?\d+,\d %/);
  await expect(box).toContainText(/Prognos \d{4}\s*\d+ liter/);
  await expect(box).toContainText(/Mål 2040\s*100 liter/);
});

/**
 * Test 2: The diagram is drawn with actual, trend and forecast.
 * Pass: the chart has the three series in the legend.
 * Fail: too few years of data, or the chart did not render.
 */
test('Diagrammet visar faktisk, trendlinje och prognos', async ({ page }) => {
  await openMunicipality(page, 'Malmö');
  const legend = card(page).locator('.apexcharts-legend');

  await expect(legend).toContainText('Faktisk');
  await expect(legend).toContainText('Trendlinje');
  await expect(legend).toContainText('Prognos');
});

/**
 * Test 3: The goal text says over or under the goal.
 * Pass: Malmö is above 100 L and Bjuv below.
 * Fail: the comparison against the goal is wrong, or the 70 % share is
 * no longer used (Bjuv would then end up above 100 L).
 */
test('Måltexten visar över eller under målet', async ({ page }) => {
  await openMunicipality(page, 'Malmö');
  await expect(card(page)).toContainText(/\d+ liter över målet idag/);

  await openMunicipality(page, 'Bjuv');
  await expect(card(page)).toContainText(/\d+ liter under målet idag/);
});

/**
 * Test 4: The note about the 70 % household share is shown.
 * Pass: the text says the values are calculated on 70 %.
 * Fail: the note is missing or HOUSEHOLD_SHARE has changed.
 */
test('Kortet visar att det räknas på 70 %', async ({ page }) => {
  await openMunicipality(page, 'Malmö');

  await expect(card(page)).toContainText('Räknat på 70 % av flödet, hushållens andel.');
});

/**
 * Test 5: Dataförklaring opens a modal with the calculation.
 * Pass: the modal opens and explains the calculation with 70 %.
 * Fail: the button is missing or the modal does not open.
 */
test('Dataförklaring öppnar en förklaring av beräkningen', async ({ page }) => {
  await openMunicipality(page, 'Malmö');
  await card(page).getByRole('button', { name: 'Dataförklaring' }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Vatten per invånare');
  await expect(dialog).toContainText('70 % (hushållens andel)');
});

/**
 * Test 6: Changing municipality changes the values.
 * Pass: Malmö and Bjuv show different latest values.
 * Fail: the card does not refetch when the municipality changes.
 */
test('Byte av kommun ger andra värden', async ({ page }) => {
  await openMunicipality(page, 'Malmö');
  const malmo = await card(page).locator('dd').first().innerText();

  await openMunicipality(page, 'Bjuv');
  const bjuv = await card(page).locator('dd').first().innerText();

  expect(bjuv).not.toBe(malmo);
});
