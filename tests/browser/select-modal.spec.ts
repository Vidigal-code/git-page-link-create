import { expect, test } from '@playwright/test';

test.use({ hasTouch: true });

test('content selection opens a centered modal and returns focus after selection', async ({ page }) => {
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('create/');
    const select = page.getByLabel('Select content type', { exact: true }).first();
    await select.click();
    const dialog = page.getByRole('dialog', { name: 'Select content type', exact: true });
    await expect(dialog).toBeVisible();
    const bounds = await dialog.boundingBox();
    if (!bounds) throw new Error('The selection dialog has no visible bounds');
    expect(Math.abs(bounds.x + bounds.width / 2 - 160)).toBeLessThan(2);
    expect(Math.abs(bounds.y + bounds.height / 2 - 284)).toBeLessThan(2);
    await dialog.getByRole('button', { name: 'Markdown', exact: true }).click();
    await expect(select).toHaveValue('md');
    await expect(dialog).toHaveCount(0);
    await expect(select).toBeFocused();
    await select.press('Enter');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(select).toBeFocused();
});

test('mobile header selections support touch, keyboard navigation and backdrop dismissal', async ({ page }) => {
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('create/');
    await page.getByRole('button', { name: 'Toggle menu', exact: true }).tap();
    const language = page.getByRole('combobox', { name: 'Language', exact: true });
    await language.tap();
    const dialog = page.getByRole('dialog', { name: 'Language', exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { pressed: true })).toBeFocused();
    await page.keyboard.press('Home');
    await expect(dialog.getByRole('button', { name: 'Portuguese', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(dialog.getByRole('button', { name: 'English', exact: true })).toBeFocused();
    await page.keyboard.press('End');
    await expect(dialog.getByRole('button', { name: 'Spanish', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
    expect(await dialog.evaluate((element) => getComputedStyle(element, '::backdrop').backgroundColor)).toBe('rgba(0, 0, 0, 0.7)');
    expect(await page.locator('body').evaluate((element) => element.style.overflow)).toBe('hidden');
    await page.touchscreen.tap(2, 2);
    await expect(dialog).toHaveCount(0);
    await expect(language).toBeFocused();
    expect(await page.locator('body').evaluate((element) => element.style.overflow)).toBe('');
    await language.tap();
    await dialog.getByRole('button', { name: 'Close', exact: true }).tap();
    await expect(dialog).toHaveCount(0);
});

test('desktop selection remains centered and scrollable in a short viewport', async ({ page }) => {
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
    await page.setViewportSize({ width: 1280, height: 360 });
    await page.goto('create/');
    const select = page.getByLabel('Select content type', { exact: true }).first();
    await select.press('ArrowDown');
    const dialog = page.getByRole('dialog', { name: 'Select content type', exact: true });
    await expect(dialog).toBeVisible();
    const bounds = await dialog.boundingBox();
    if (!bounds) throw new Error('The selection dialog has no visible bounds');
    expect(Math.abs(bounds.x + bounds.width / 2 - 640)).toBeLessThan(2);
    expect(Math.abs(bounds.y + bounds.height / 2 - 180)).toBeLessThan(2);
    expect(bounds.height).toBeLessThanOrEqual(328);
    await page.keyboard.press('End');
    await expect(dialog.getByRole('button', { name: 'Recovery Tool', exact: true })).toBeFocused();
    await expect(dialog.getByRole('button', { name: 'Recovery Tool', exact: true })).toBeInViewport();
});
