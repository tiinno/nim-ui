import { test, expect } from '@playwright/test';

/**
 * The operations template once sat on a fixed-width canvas wider than the docs
 * column, so its right-hand panel was cut off at every common desktop size.
 * jsdom reports every box as zero, so only a real browser can see that.
 *
 * Measured on named controls at the right-hand edge of each region rather than
 * by scanning for overflow: the queue table is allowed to scroll inside its own
 * card, and a scan has to guess which scrollers are legitimate.
 */
test('the operations template fits its column at every width', async ({ page }) => {
  await page.goto('/patterns/backoffice-operations-template/');
  const figure = page.locator('#nd-page figure').first();
  const edges = {
    topbar: figure.getByRole('button', { name: 'Create order' }),
    toolbar: figure.getByRole('button', { name: 'Columns' }),
    filters: figure.getByRole('button', { name: 'Clear all filters' }),
    bulk: figure.getByRole('button', { name: 'Approve', exact: true }),
    inspector: figure.getByRole('button', { name: 'Approve release' }),
  };

  for (const width of [375, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const frame = (await figure.boundingBox())!;
    for (const [region, control] of Object.entries(edges)) {
      const box = await control.boundingBox();
      expect(box, `${region} is not rendered at ${width}px`).not.toBeNull();
      expect(box!.x, `${region} at ${width}px`).toBeGreaterThanOrEqual(frame.x);
      expect(box!.x + box!.width, `${region} at ${width}px`).toBeLessThanOrEqual(frame.x + frame.width);
    }
  }
});

test('headings inside a live demo keep the font the kit ships', async ({ page }) => {
  await page.goto('/patterns/backoffice-operations-template/');
  const family = (selector: string) =>
    page.locator(selector).first().evaluate((e) => getComputedStyle(e).fontFamily);

  expect(await family('#nd-page figure h1')).toBe(await family('#nd-page figure p'));
  expect(await family('#nd-page > h1')).not.toBe(await family('#nd-page figure h1'));
});
