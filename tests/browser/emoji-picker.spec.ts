import { expect, test, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { emojibaseResponseBody } from '../helpers/emojiData';

const EDITOR_LABEL = 'Bio';
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const MOBILE_VIEWPORT = { width: 320, height: 568 };
const MIN_TOUCH_TARGET = 40;

async function openEditor(page: Page, context: BrowserContext): Promise<Locator> {
    await context.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
    await context.route('https://cdn.jsdelivr.net/**', (route) => {
        const body = emojibaseResponseBody(route.request().url());
        return body === null ? route.abort() : route.fulfill({ contentType: 'application/json', body });
    });
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
    await page.goto('create-links/');
    return page.getByRole('textbox', { name: EDITOR_LABEL, exact: true });
}

function emojiButton(page: Page): Locator {
    return page.getByRole('toolbar').getByRole('button', { name: 'Insert emoji', exact: true });
}

async function boundsOf(locator: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
    const bounds = await locator.boundingBox();
    if (!bounds) throw new Error('The element has no visible bounds');
    return bounds;
}

test.describe('on a wide screen', () => {
    test.use({ viewport: DESKTOP_VIEWPORT });

    test('the picker floats beside its button and inserts the emoji at the caret', async ({ page, context }) => {
        const editor = await openEditor(page, context);
        await editor.click();
        await page.keyboard.type('Hello world');
        for (let index = 0; index < ' world'.length; index += 1) await page.keyboard.press('ArrowLeft');

        await emojiButton(page).click();
        const dialog = page.getByRole('dialog', { name: 'Insert emoji', exact: true });
        await expect(dialog).toBeVisible();
        await expect(emojiButton(page)).toHaveAttribute('aria-expanded', 'true');
        const search = dialog.getByRole('searchbox', { name: 'Search emoji', exact: true });
        await expect(search).toBeFocused();

        const trigger = await boundsOf(emojiButton(page));
        const panel = await boundsOf(dialog);
        const opensBelow = panel.y >= trigger.y + trigger.height;
        const gap = opensBelow ? panel.y - (trigger.y + trigger.height) : trigger.y - (panel.y + panel.height);
        expect(gap).toBeGreaterThanOrEqual(0);
        expect(gap).toBeLessThan(16);
        expect(panel.x).toBeGreaterThanOrEqual(0);
        expect(panel.x + panel.width).toBeLessThanOrEqual(DESKTOP_VIEWPORT.width);
        expect(panel.y + panel.height).toBeLessThanOrEqual(DESKTOP_VIEWPORT.height);

        await search.fill('joy');
        await expect(dialog.getByRole('gridcell', { name: 'Grinning face', exact: true })).toHaveCount(0);
        await dialog.getByRole('gridcell', { name: 'Face with tears of joy', exact: true }).click();

        await expect(dialog).toHaveCount(0);
        await expect(editor).toHaveText('Hello😂 world');
        await expect(editor).toBeFocused();
        await page.keyboard.type('!');
        await expect(editor).toHaveText('Hello😂! world');
        await expect(page.frameLocator('iframe').locator('.bio')).toHaveText('Hello😂! world');
    });

    test('the picker supports keyboard selection, skin tones and dismissal', async ({ page, context }) => {
        const editor = await openEditor(page, context);
        await editor.click();

        await emojiButton(page).click();
        const dialog = page.getByRole('dialog', { name: 'Insert emoji', exact: true });
        await dialog.getByRole('button', { name: /^Skin tone/ }).click();
        await dialog.getByRole('searchbox').fill('waving');
        await expect(dialog.getByRole('gridcell', { name: 'Waving hand', exact: true })).toHaveText('👋🏻');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await expect(dialog).toHaveCount(0);
        await expect(editor).toHaveText('👋🏻');

        await emojiButton(page).click();
        await page.keyboard.press('Escape');
        await expect(dialog).toHaveCount(0);

        await emojiButton(page).click();
        await page.mouse.click(DESKTOP_VIEWPORT.width - 5, DESKTOP_VIEWPORT.height - 5);
        await expect(dialog).toHaveCount(0);
        await expect(editor).toHaveText('👋🏻');
    });
});

test.describe('on a small touch screen', () => {
    test.use({ viewport: MOBILE_VIEWPORT, hasTouch: true });

    test('the picker opens as a centered modal that fits the screen and inserts the tapped emoji', async ({ page, context }) => {
        const editor = await openEditor(page, context);
        await editor.tap();
        await page.keyboard.type('Hi');

        await emojiButton(page).tap();
        const dialog = page.getByRole('dialog', { name: 'Insert emoji', exact: true });
        await expect(dialog).toBeVisible();
        await expect(dialog.getByRole('searchbox')).not.toBeFocused();

        const panel = await boundsOf(dialog);
        expect(Math.abs(panel.x + panel.width / 2 - MOBILE_VIEWPORT.width / 2)).toBeLessThan(2);
        expect(Math.abs(panel.y + panel.height / 2 - MOBILE_VIEWPORT.height / 2)).toBeLessThan(2);
        expect(panel.x).toBeGreaterThanOrEqual(0);
        expect(panel.x + panel.width).toBeLessThanOrEqual(MOBILE_VIEWPORT.width);
        expect(panel.height).toBeLessThanOrEqual(MOBILE_VIEWPORT.height);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(MOBILE_VIEWPORT.width);

        const emoji = dialog.getByRole('gridcell', { name: 'Grinning face', exact: true });
        const cell = await boundsOf(emoji);
        expect(cell.width).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
        expect(cell.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
        expect(cell.x + cell.width).toBeLessThanOrEqual(panel.x + panel.width);

        await emoji.tap();
        await expect(dialog).toHaveCount(0);
        await expect(editor).toHaveText('Hi😀');
    });

    test('the modal closes from its close button and from a tap on the backdrop', async ({ page, context }) => {
        const editor = await openEditor(page, context);
        await editor.tap();
        const dialog = page.getByRole('dialog', { name: 'Insert emoji', exact: true });

        await emojiButton(page).tap();
        await dialog.getByRole('button', { name: 'Close', exact: true }).tap();
        await expect(dialog).toHaveCount(0);
        await expect(emojiButton(page)).toHaveAttribute('aria-expanded', 'false');

        await emojiButton(page).tap();
        await expect(dialog).toBeVisible();
        await page.touchscreen.tap(MOBILE_VIEWPORT.width / 2, 4);
        await expect(dialog).toHaveCount(0);
        await expect(editor).toHaveText('');
    });
});
