import { test, expect } from '@playwright/test';

// NIMUI-107: these examples passed `options` to Select, which has no such prop,
// so each one rendered a label with no control under it and the build stayed green.
const FIELDS = [
  { page: '/components/forms/form-field/', names: ['Country*', 'Role'] },
  { page: '/components/forms/form-layout/', names: ['Warehouse', 'Risk level'] },
];

for (const { page: path, names } of FIELDS) {
  test(`${path} renders a named combobox for every Select field`, async ({ page }) => {
    await page.goto(path);
    for (const name of names) {
      await expect(page.getByRole('combobox', { name, exact: true })).toBeVisible();
    }
  });
}
