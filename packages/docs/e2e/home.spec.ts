import { test, expect } from '@playwright/test';

/**
 * The home page shows a full workspace and eight category specimens: dozens of
 * controls that do nothing. They are pictures, so a keyboard user must step
 * from one real link to the next without landing inside any of them.
 */
test('the live specimens add no tab stops', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Browse components' }).focus();
  for (const name of ['See how it is composed', 'Data Display', 'Forms', 'Primitives']) {
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name, exact: true })).toBeFocused();
  }
});

test('the home page never scrolls sideways', async ({ page }) => {
  await page.goto('/');
  for (const width of [375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, `overflow at ${width}px`).toBe(0);
  }
});
