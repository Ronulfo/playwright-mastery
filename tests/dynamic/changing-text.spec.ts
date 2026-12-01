import { test, expect } from '@playwright/test';

test.describe('Changing Text', () => {
  test.beforeEach(({ page }) => {
    page.goto('/dynamic/changing-text');
  });

  test('Run the job and assert each status in order: Queued, Running, Passed.', async ({
    page,
  }) => {
    const status = page.getByTestId('job-status');
    await expect(status).toHaveText('Not started');
    await page.getByRole('button', { name: 'Run job' }).click();
    await expect(status).toHaveText('Queued');
    await expect(status).toHaveText('Running');
    await expect(status).toHaveText('Passed');
  });

  test('Place an order and assert the confirmation format with a regular expression.', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Place order' }).click();
    const confirmation = page.getByTestId('order-confirmation');
    await expect(confirmation).toHaveText(/Order ORD-\d+ confirmed/);
  });

  test('Read the order ID from the confirmation and assert a second order gets a different ID.', async ({
    page,
  }) => {
    // written by AI
    await page.getByRole('button', { name: 'Place order' }).click();
    const confirmation = page.getByTestId('order-confirmation');
    const firstOrderId = (await confirmation.textContent())?.match(/ORD-\d+/)?.[0];

    await page.getByRole('button', { name: 'Place order' }).click();
    const secondConfirmation = page.getByTestId('order-confirmation');
    const secondOrderId = (await secondConfirmation.textContent())?.match(/ORD-\d+/)?.[0];
    await expect(secondOrderId).toBeTruthy();
    expect(secondOrderId).not.toBe(firstOrderId);
  });

  test('Read the order ID from the confirmation and assert a second order gets a different ID. 1', async ({
    page,
  }) => {
    // written by me
    await page.getByRole('button', { name: 'Place order' }).click();
    const confirmation = page.getByTestId('order-confirmation');
    const firstOrderId = await confirmation.textContent();

    await page.getByRole('button', { name: 'Place order' }).click();
    const secondConfirmation = page.getByTestId('order-confirmation');
    const secondOrderId = await secondConfirmation.textContent();
    expect(secondOrderId).not.toBe(firstOrderId);
  });
});
