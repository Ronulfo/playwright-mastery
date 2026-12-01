import { test, expect } from '@playwright/test';

const RESULTS = {
  order: 'Order submitted',
  export: 'Report exported',
  offer: 'Offer claimed',
  terms: 'Terms accepted',
};

test.describe('Actionability', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dynamic/actionability');
  });

  test('submits the order after the button becomes enabled', async ({ page }) => {
    const prepareOrder = page.getByRole('button', { name: 'Prepare order' });
    const submitOrder = page.getByRole('button', { name: 'Submit order' });

    await prepareOrder.click();
    await expect(submitOrder).toBeDisabled();
    await submitOrder.click();

    await expect(page.getByTestId('submit-result')).toHaveText(RESULTS.order);
  });

  test('exports the report after the overlay clears', async ({ page }) => {
    const refreshData = page.getByRole('button', { name: 'Refresh data' });
    const exportButton = page.getByRole('button', { name: 'Export' });

    await refreshData.click();
    await exportButton.click();

    await expect(page.getByTestId('export-result')).toHaveText(RESULTS.export);
  });

  test('does not export when the click is forced through the overlay', async ({ page }) => {
    const refreshData = page.getByRole('button', { name: 'Refresh data' });
    const exportButton = page.getByRole('button', { name: 'Export' });
    const exportResult = page.getByTestId('export-result');

    await refreshData.click();
    // force: true bypasses actionability checks and can hide bugs in real user interactions.

    await exportButton.click({ force: true });

    await expect(page.getByText('Refreshing...')).toBeHidden(); // use the real overlay locator
    await expect(refreshData).toBeEnabled();
    await expect(exportResult).toHaveCount(0);
  });

  test('waits for the offer to stop moving before claiming it', async ({ page }) => {
    const showOffer = page.getByRole('button', { name: 'Show offer' });
    const claimOffer = page.getByRole('button', { name: 'Claim offer' });

    await showOffer.click();
    await expect(claimOffer).toBeVisible();

    const before = await claimOffer.boundingBox();
    await page.evaluate(() => new Promise(requestAnimationFrame)); // wait exactly one frame
    const after = await claimOffer.boundingBox();
    expect(after?.x).not.toBe(before?.x); // proves it was still sliding

    await claimOffer.click(); // Playwright waits until it's stable

    await expect(page.getByTestId('offer-result')).toHaveText(RESULTS.offer);
  });

  test('accepts terms using the out-of-view button', async ({ page }) => {
    const acceptTerms = page.getByRole('button', { name: 'Accept terms' });

    await acceptTerms.click();

    await expect(page.getByTestId('scroll-result')).toHaveText(RESULTS.terms);
  });

  test('times out when submitting before preparing the order', async ({ page }) => {
    const submitOrder = page.getByRole('button', { name: 'Submit order' });

    const submitAttempt = submitOrder.click({ timeout: 1000 });

    await expect(submitAttempt).rejects.toThrow(/element is not enabled/);
  });
});
