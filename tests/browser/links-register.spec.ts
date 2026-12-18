import { expect, test, type Page } from '@playwright/test';

const WIDE_WIDTHS = [901, 1280, 1920];
const COMPACT_WIDTHS = [320, 375, 768, 900];
const ACTION_COUNT = 4;
const TOLERANCE_PX = 1;

interface Box { x: number; y: number; width: number; height: number }

async function firstEntryLayout(page: Page, width: number): Promise<{ actions: Box[]; card: Box }> {
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./');

    const card = page.getByRole('main').getByRole('article').first();
    const buttons = card.getByRole('button');
    await expect(buttons).toHaveCount(ACTION_COUNT);
    await expect(buttons.first()).toHaveText('Copy Link');

    const boxes = await Promise.all([card, ...(await buttons.all())].map(async (locator) => {
        const box = await locator.boundingBox();
        if (!box) throw new Error('The element has no visible bounds');
        return box;
    }));
    return { card: boxes[0], actions: boxes.slice(1) };
}

function expectSameSize(actions: Box[]): void {
    for (const action of actions) {
        expect(Math.abs(action.width - actions[0].width)).toBeLessThanOrEqual(TOLERANCE_PX);
        expect(Math.abs(action.height - actions[0].height)).toBeLessThanOrEqual(TOLERANCE_PX);
    }
}

for (const width of WIDE_WIDTHS) {
    test(`link register actions sit side by side with one size at ${width}px`, async ({ page }) => {
        const { actions, card } = await firstEntryLayout(page, width);

        expectSameSize(actions);
        actions.forEach((action, index) => {
            expect(Math.abs(action.y - actions[0].y)).toBeLessThanOrEqual(TOLERANCE_PX);
            if (index > 0) expect(action.x).toBeGreaterThanOrEqual(actions[index - 1].x + actions[index - 1].width);
        });
        const last = actions[actions.length - 1];
        expect(actions[0].x).toBeGreaterThanOrEqual(card.x);
        expect(last.x + last.width).toBeLessThanOrEqual(card.x + card.width + TOLERANCE_PX);
    });
}

for (const width of COMPACT_WIDTHS) {
    test(`link register actions are stacked with one size at ${width}px`, async ({ page }) => {
        const { actions, card } = await firstEntryLayout(page, width);

        expectSameSize(actions);
        actions.forEach((action, index) => {
            expect(Math.abs(action.x - actions[0].x)).toBeLessThanOrEqual(TOLERANCE_PX);
            if (index > 0) expect(action.y).toBeGreaterThanOrEqual(actions[index - 1].y + actions[index - 1].height);
        });
        expect(actions[0].width).toBeLessThanOrEqual(card.width);
        expect(actions[0].width).toBeGreaterThan(card.width / 2);
    });
}
