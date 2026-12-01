import { test, expect, type Page } from '@playwright/test';

const waitForSaveResponse = (page: Page) =>
  page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/status/200') && response.request().method() === 'GET',
  );

test.describe('Flaky Lab', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dynamic/flaky-lab');
  });

  test('fetches the report and asserts it appears', async ({ page }) => {
    await page.getByRole('button', { name: 'Fetch report' }).click();
    const report = page.getByTestId('report');
    await expect(report).toHaveText(/^Report ready: \d+ tests, \d+ passed$/, { timeout: 10_000 });
  });

  test('selects Beta even as the services list reorders', async ({ page }) => {
    // Filter by text, not position: the list reorders every second.
    const betaButton = page
      .getByRole('list', { name: 'Services' })
      .getByRole('listitem')
      .filter({ has: page.getByText('Beta', { exact: true }) })
      .getByRole('button', { name: 'Select' });
    const selected = page.getByTestId('selected-service');

    // Every row is remounted each second. A remount between mousedown and mouseup
    // swallows the click, so retry click + assertion together.
    await expect(async () => {
      await betaButton.click();
      await expect(selected).toHaveText('Selected service: Beta', { timeout: 1000 });
    }).toPass({ timeout: 10_000 });
  });

  test('tries nth() to pick Beta by position and watch it pick the wrong service', async ({
    page,
  }) => {
    test.skip(
      true,
      'The list order changes, so this intentionally incorrect locator can pass by chance.',
    );

    const betaButton = page
      .getByRole('list', { name: 'Services' })
      .getByRole('listitem')
      .nth(1)
      .getByRole('button', { name: 'Select' });
    const selected = page.getByTestId('selected-service');

    await betaButton.click();
    await expect(selected).toHaveText('Selected service: Beta');
  });

  test('clicks "Quick save" and waits for its response without a race', async ({ page }) => {
    const quickSave = page.getByRole('button', { name: 'Quick save' });
    const result = page.getByTestId('save-result');

    const [saveResponse] = await Promise.all([waitForSaveResponse(page), quickSave.click()]);

    expect(saveResponse.status()).toBe(200);
    await expect(result).toHaveText('Saved');
  });
});
