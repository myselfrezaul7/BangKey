import { expect, test } from '@playwright/test';

test('WebGL2 glass menu remains keyboard dismissible', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');

  expect(await page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl2')))).toBe(true);

  const trigger = page.getByRole('button', { name: 'আরও কাজ' });
  await trigger.click();
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(trigger).toHaveAttribute('data-glass-tempo', 'quick');

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});
