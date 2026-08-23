import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';

const here = dirname(fileURLToPath(import.meta.url));
const isolatedStyles = readFileSync(resolve(here, '../../ui/dist/styles-isolated.css'), 'utf8');

test('the isolated stylesheet contains its utilities and dark mode inside the Nim boundary only', async ({ page }) => {
  await page.setContent(`
    <style>
      .outside { color: rgb(1, 2, 3); box-sizing: content-box; }
    </style>
    <p class="outside">Host-owned surface</p>
    <section class="dark">
      <div data-nim-ui>
        <div class="rounded-md border border-neutral-200 bg-white dark:bg-neutral-950 p-5">
          <p class="text-sm text-neutral-900 dark:text-neutral-100">Queued work</p>
          <div class="h-px w-full bg-neutral-200 dark:bg-neutral-800"></div>
          <button class="inline-flex h-9 px-3.5 bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950">Open</button>
        </div>
      </div>
    </section>
  `);
  await page.addStyleTag({ content: isolatedStyles });

  const styles = await page.evaluate(() => {
    const outside = document.querySelector('.outside')!;
    const button = document.querySelector('[data-nim-ui] button')!;
    const card = document.querySelector('[data-nim-ui] > div')!;
    return {
      outsideColor: getComputedStyle(outside).color,
      outsideBoxSizing: getComputedStyle(outside).boxSizing,
      buttonBackground: getComputedStyle(button).backgroundColor,
      cardBackground: getComputedStyle(card).backgroundColor,
      cardRadius: getComputedStyle(card).borderRadius,
    };
  });

  expect(styles.outsideColor).toBe('rgb(1, 2, 3)');
  expect(styles.outsideBoxSizing).toBe('content-box');
  expect(styles.buttonBackground).toBe('oklch(0.97 0 0)');
  expect(styles.cardBackground).toBe('oklch(0.145 0 0)');
  expect(styles.cardRadius).toBe('8px');
});
