import { test, expect, type Page } from '@playwright/test';

/**
 * Tests for the history cards under the chart on /analysvy (issue #12).
 *
 * Every chosen data source gets a card with the value for the period, the
 * change since the same period last year, and a list with the same period for
 * earlier years. The list follows "Historisk jämförelse" in the KPI selector.
 *
 * The tests run against the real backend with the default period (2025).
 * The data starts in October 2021, so 2021 is incomplete and is skipped:
 * the list shows 2024, 2023 and 2022. Precipitation only has data from
 * July 2026, so that card has no data for 2025.
 */

const VS_LAST_YEAR = 'vs. samma period föregående år';
const NO_DATA = 'Ingen data för perioden';

// Every history card, with or without data
const cards = (page: Page) =>
  page.locator('div.rounded-2xl').filter({ hasText: new RegExp(`${VS_LAST_YEAR}|${NO_DATA}`) });

const card = (page: Page, source: string) => cards(page).filter({ hasText: source });

const yearSelect = (page: Page) => page.getByRole('combobox').filter({ hasText: 'Föregående' });

// Varje sida hämtar många år på en gång. Körs testerna parallellt hinner
// backenden inte svara, så de här körs ett i taget.
test.describe.configure({ mode: 'default' });

test.beforeEach(async ({ page }) => {
  await page.goto('/analysvy');
  // Korten hämtar flera år bakåt, så det kan ta en stund
  await expect(card(page, 'Elförbrukning')).toContainText('kWh', { timeout: 30_000 });
});

/**
 * Test 1: There is one card per chosen source.
 * Pass: four cards, one for each default source.
 * Fail: a card is missing, or the cards do not follow the selector.
 */
test('det finns ett kort per vald datakälla', async ({ page }) => {
  await expect(cards(page)).toHaveCount(4);

  for (const source of ['Elförbrukning', 'Vattenproduktion', 'Nederbörd', 'Vattennivå']) {
    await expect(card(page, source)).toHaveCount(1);
  }
});

/**
 * Test 2: A card shows the value, the unit and the change since last year.
 * Pass: the electricity card shows a value in kWh, a change in percent and
 * the text under the value.
 * Fail: the value or the comparison with last year is missing.
 */
test('kortet visar värde och förändring mot förra året', async ({ page }) => {
  const electricity = card(page, 'Elförbrukning');

  await expect(electricity).toContainText(/\d[\d\s]* kWh/);
  await expect(electricity).toContainText(/\d+,\d %/);
  await expect(electricity).toContainText(VS_LAST_YEAR);
});

/**
 * Test 3: The list shows earlier years that have data.
 * The default is "Föregående 5 år", but only 2024–2022 have data for the
 * whole period.
 * Pass: the list has the rows 2024, 2023 and 2022.
 * Fail: an incomplete year is shown, or a year with data is missing.
 */
test('listan visar tidigare år som har data', async ({ page }) => {
  const rows = card(page, 'Elförbrukning').locator('li');

  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText('2024');
  await expect(rows.nth(1)).toContainText('2023');
  await expect(rows.nth(2)).toContainText('2022');
});

/**
 * Test 4: "Föregående X år" decides how many years are listed.
 * Chooses "Föregående 2 år".
 * Pass: the list has two rows, 2024 and 2023.
 * Fail: the list ignores the choice in the selector.
 */
test('antal år i väljaren styr listan', async ({ page }) => {
  await yearSelect(page).selectOption('2');

  const rows = card(page, 'Elförbrukning').locator('li');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText('2024');
  await expect(rows.nth(1)).toContainText('2023');
});

/**
 * Test 5: Turning off the historical comparison hides the list.
 * Pass: no card has a list, but the change since last year is still shown.
 * Fail: the list stays, or the comparison with last year also disappears.
 */
test('utan historisk jämförelse försvinner listan men inte förändringen', async ({ page }) => {
  await page.getByText('Historisk jämförelse', { exact: true }).click();

  await expect(cards(page).locator('li')).toHaveCount(0);
  await expect(card(page, 'Elförbrukning')).toContainText(VS_LAST_YEAR);
});

/**
 * Test 6: A source without data shows a message.
 * Precipitation has no data for 2025.
 * Pass: the card says there is no data and has no empty list.
 * Fail: the card shows 0 or an empty list.
 */
test('en källa utan data visar ett meddelande', async ({ page }) => {
  const precipitation = card(page, 'Nederbörd');

  await expect(precipitation).toContainText(NO_DATA);
  await expect(precipitation.locator('ul')).toHaveCount(0);
});
