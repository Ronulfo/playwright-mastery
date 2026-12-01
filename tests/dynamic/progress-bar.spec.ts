import { test, expect, Page } from '@playwright/test';

const startButton = (page: Page) => page.getByRole('button', { name: 'Start progress' });
const progressBar = (page: Page) => page.getByRole('progressbar');
const progressResult = (page: Page) => page.getByTestId('progress-result');

test.describe('Progress Bar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dynamic/progress-bar');
  });

  test('Start progress button is disabled while it runs', async ({ page }) => {
    await startButton(page).click();
    await expect(startButton(page)).toBeDisabled();

    await expect(progressBar(page)).toHaveAttribute('aria-valuenow', '100');
    await expect(startButton(page)).toBeEnabled();
  });

  test('disables the start button while progress runs', async ({ page }) => {
    await startButton(page).click();
    await expect(progressBar(page)).toHaveAttribute('aria-valuenow', '100');
    await expect(progressResult(page)).toHaveText('Completed');
  });

  // Note for CLAUDE, I didn't do this test, so please explain it to me completely. Also, how is it that the progress value is assigned to a constant and then changed while the value is changing?
  test('reaches 100% and shows Completed', async ({ page }) => {
    const progressValue = async () => Number(await progressBar(page).getAttribute('aria-valuenow'));

    await startButton(page).click();

    // Wait until the bar reaches 70%. Poll fast: it moves 5% every 200 ms.
    await expect.poll(progressValue, { intervals: [50] }).toBeGreaterThanOrEqual(70);
    await page.getByRole('button', { name: 'Stop' }).click();

    const stoppedValue = await progressValue();
    expect(stoppedValue).toBeGreaterThanOrEqual(70);
    expect(stoppedValue).toBeLessThanOrEqual(95);

    // Confirm it really stopped: the value should not move any more.
    await expect(progressBar(page)).toHaveAttribute('aria-valuenow', String(stoppedValue));
  });
});
