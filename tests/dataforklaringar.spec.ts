import { test, expect, type Page } from '@playwright/test';

/**
 * Tests for the data descriptions (issue #78).
 *
 * Charts have a "Dataförklaring" button that opens a dialog with the source,
 * unit and calculation of the data. Each chart must show its own description,
 * not placeholder text or the description of another chart.
 *
 * The texts are in src/data/descriptionData.tsx. The buttons only show up when
 * the page has loaded, so the tests need a running backend.
 */

test.use({ locale: 'sv-SE' });

// Several pages fetch many years of data, so the tests in this file run one
// after the other and wait longer for the buttons.
const DATA = { timeout: 30_000 };
test.describe.configure({ mode: 'default', timeout: 90_000 });

/** Text from the old placeholders that must never be shown */
const PLACEHOLDER = /mockdata|SI-enhet\?|Vart kommer datan ifrån|Hur den är uträknad|Exempelbild/i;

/** The heading of each description, in the order the buttons have on the page */
const PAGES = [
  {
    path: '/production',
    titles: [
      'Produktion per verk',
      'Jämför år',
      'Produktion per säsong',
      'Energi per producerad m³ vatten',
      'Produktion per invånare',
      'Leverans per kommun',
      'Trend och prognos',
    ],
  },
  {
    path: '/elOverview',
    titles: [
      'Elförbrukning år för år',
      'Elförbrukning över tid',
      'Jämför anläggningar',
      'Insikter från energidata',
    ],
  },
  {
    path: '/waterUsagePage',
    titles: ['Vattenleverans per capita', 'Befolkningsutveckling', 'Vatten per invånare'],
  },
  {
    path: '/sustainabilityPage',
    titles: [
      'Vattenförbrukning över tid',
      'Vattenleverans per capita',
      'Vattennivå, temperatur och nederbörd',
      'Elförbrukning år för år',
    ],
  },
];

const descriptionButtons = (page: Page) => page.getByRole('button', { name: 'Dataförklaring' });

/** Opens description number `index` on the page and returns the dialog */
async function openDescription(page: Page, index = 0) {
  await descriptionButtons(page).nth(index).click(DATA);
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog;
}

/**
 * Test 1: Every chart shows its own description.
 * Opens each description on the page and reads the dialog.
 * Pass: the headings match the charts, and every dialog has a source, a unit
 * and a calculation without placeholder text.
 * Fail: a chart shows the text of another chart, a placeholder is back, or a
 * button was added or removed without updating the list above.
 */
for (const { path, titles } of PAGES) {
  test(`${path} visar rätt dataförklaring för varje diagram`, async ({ page }) => {
    await page.goto(path);
    await expect(descriptionButtons(page)).toHaveCount(titles.length, DATA);

    for (const [index, title] of titles.entries()) {
      await test.step(title, async () => {
        const dialog = await openDescription(page, index);

        await expect(dialog.getByRole('heading', { name: title, exact: true })).toBeVisible();
        for (const label of ['Datakälla:', 'Enhet:', 'Beräkning:']) {
          await expect(dialog.getByText(label, { exact: true })).toBeVisible();
        }
        await expect(dialog).not.toContainText(PLACEHOLDER);

        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
      });
    }
  });
}

/**
 * Test 2: The lake description has the right source and calculation.
 * Opens the description on each lake page.
 * Pass: the water level comes from Sydvatten's own meters and precipitation is
 * a daily sum.
 * Fail: the old text is back, which said SGU and a daily average.
 */
for (const path of ['/vomb', '/ringsjon', '/bolmen']) {
  test(`${path} förklarar sjöns data med rätt källa`, async ({ page }) => {
    await page.goto(path);
    const dialog = await openDescription(page);

    await expect(dialog).toContainText('Vattennivå: Sydvattens nivåmätare');
    await expect(dialog).toContainText('Nederbörd är dygnets summa');
    await expect(dialog).not.toContainText('SGU');
  });
}

/**
 * Test 3: "Alla mätare" explains the electricity of each facility.
 * Opens the first description on the page. All cards use the same text.
 * Pass: the description is about electricity per facility, in kWh.
 * Fail: the placeholder is back.
 */
test('Alla mätare förklarar elförbrukningen per anläggning', async ({ page }) => {
  await page.goto('/el_alla');
  const dialog = await openDescription(page);

  await expect(
    dialog.getByRole('heading', { name: 'Elförbrukning per anläggning', exact: true }),
  ).toBeVisible();
  await expect(dialog).toContainText('kWh');
  await expect(dialog).not.toContainText(PLACEHOLDER);
});
