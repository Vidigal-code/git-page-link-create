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
    await expect(select).toHaveAttribute('data-value', 'md');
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

test('editor toolbar selections open the same centered modal on small screens', async ({ page, context }) => {
    await context.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('create-jobs/');
    const font = page.getByRole('combobox', { name: 'Font', exact: true }).first();
    await expect(font).toBeEnabled();
    await font.tap();
    const dialog = page.getByRole('dialog', { name: 'Font', exact: true });
    await expect(dialog).toBeVisible();
    const bounds = await dialog.boundingBox();
    if (!bounds) throw new Error('The selection dialog has no visible bounds');
    expect(Math.abs(bounds.x + bounds.width / 2 - 180)).toBeLessThan(2);
    expect(Math.abs(bounds.y + bounds.height / 2 - 320)).toBeLessThan(2);
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(360);
    expect(await dialog.evaluate((element) => getComputedStyle(element, '::backdrop').backgroundColor)).toBe('rgba(0, 0, 0, 0.7)');
    const georgia = dialog.getByRole('button', { name: 'Georgia', exact: true });
    await expect(georgia).toHaveCSS('font-family', /Georgia/);
    await georgia.tap();
    await expect(dialog).toHaveCount(0);
    await expect(font).toHaveAttribute('data-value', '5');
});

test('selection dialogs and native controls follow the active theme', async ({ page }) => {
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('create/');
    const readColors = () => page.evaluate(() => {
        const dialog = document.querySelector('dialog');
        if (!dialog) throw new Error('The selection dialog is not open');
        return {
            scheme: getComputedStyle(document.documentElement).colorScheme,
            page: getComputedStyle(document.body).backgroundColor,
            dialog: getComputedStyle(dialog).backgroundColor,
            dialogScheme: getComputedStyle(dialog).colorScheme,
        };
    });
    const select = page.getByLabel('Select content type', { exact: true }).first();
    await select.tap();
    const initial = await readColors();
    expect(initial.dialog).toBe(initial.page);
    expect(initial.dialogScheme).toBe(initial.scheme);
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Toggle menu', exact: true }).tap();
    await page.getByRole('combobox', { name: 'Theme', exact: true }).tap();
    const themes = page.getByRole('dialog', { name: 'Theme', exact: true });
    await themes.getByRole('button', { name: 'GitHub Light', exact: true }).tap();
    await expect(themes).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(initial.page);

    await page.getByRole('combobox', { name: 'Theme', exact: true }).tap();
    const switched = await readColors();
    expect(switched.dialog).toBe(switched.page);
    expect(switched.dialogScheme).toBe(switched.scheme);
});
