import { test, expect } from '@playwright/test';

test.describe('Appear & Disappear', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dynamic/appear-disappear');
  });

  test('click "Show element" and assert the delayed element appears', async ({ page }) => {
    await page.getByRole('button', { name: 'Show element' }).click();
    const delayedElement = page.getByTestId('delayed-element');
    await expect(delayedElement).toBeVisible();
    await expect(delayedElement).toHaveText('Element appeared!');
  });

  test('click "Load slowly" and make the assertion pass', async ({ page }) => {
    await page.getByRole('button', { name: 'Load slowly' }).click();
    const slowElement = page.getByTestId('slow-element');
    await expect(slowElement).toBeVisible({ timeout: 10000 });
    await expect(slowElement).toHaveText('Finally loaded after 7 seconds');
  });

  test('start loading: assert the spinner appears, then disappears, then the result is shown', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Start loading' }).click();
    const spinner = page.getByTestId('loading-spinner');
    await expect(spinner).toBeVisible();
    await expect(spinner).toBeHidden();
    const resultElement = page.getByTestId('loading-result');
    await expect(resultElement).toBeVisible();
    await expect(resultElement).toHaveText('Loading complete!');
  });

  test('save a draft and assert the toast appears and then goes away by itself', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Save draft' }).click();
    const toast = page.getByTestId('toast');
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText(/Draft saved/);
    await expect(toast).toBeHidden();
  });

  test('remove one element and hide the other', async ({ page }) => {
    await page.getByRole('button', { name: 'Remove element' }).click();
    expect(page.getByTestId('disappearing-element')).not.toBeAttached();
    await page.getByRole('button', { name: 'Hide element' }).click();
    expect(page.getByTestId('hidden-element')).toBeHidden();
  });
});
