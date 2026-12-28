import { test, expect } from '@playwright/test';

test('every combobox on the Select page has an accessible name', async ({ page }) => {
  await page.goto('/components/primitives/select/');

  const comboboxes = await page.getByRole('combobox').all();
  expect(comboboxes.length, 'The demos did not render.').toBeGreaterThanOrEqual(7);

  for (const combobox of comboboxes) {
    await expect
      .soft(combobox, `"${await combobox.innerText()}" has only a placeholder, which is not a name.`)
      .toHaveAccessibleName(/\S/, { timeout: 500 });
  }
});

test('the FormField page has no duplicate ids', async ({ page }) => {
  await page.goto('/components/forms/form-field/');

  const ids = await page.$$eval('[id]', (nodes) => nodes.map((node) => node.id));
  expect(ids, 'The email examples did not render.').toContain('email');
  expect(
    ids.filter((id, index) => ids.indexOf(id) !== index),
    'A label points at the first element with its id, so clicking a later one focuses the wrong field.'
  ).toEqual([]);
});

for (const { path, name } of [
  { path: '/components/forms/combobox/', name: 'Framework' },
  { path: '/components/forms/multi-select/', name: 'Review owners' },
]) {
  test(`the combobox on ${path} has an accessible name`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('combobox')).toHaveAccessibleName(name);
  });
}
