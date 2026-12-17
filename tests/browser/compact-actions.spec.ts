import { expect, test, type Locator, type Page } from '@playwright/test';

const COMPACT_WIDTHS = [320, 375, 768, 900];
const DESKTOP_WIDTH = 1280;
const DESKTOP_WIDTHS = [901, DESKTOP_WIDTH, 1920];
const TOLERANCE_PX = 1;
/** The page scrollbar may shift the content center by half of its width. */
const CENTERING_TOLERANCE_PX = 10;
const STACKED_ACTIONS = [
    { route: 'shorturl-create/', actions: ['Gerar', 'Limpar'] },
    { route: 'chat-link/', actions: ['Copiar link', 'Abrir link', 'Limpar chat'] },
    { route: '404.html', actions: ['Voltar', 'Voltar para Início'] },
];

interface Box { x: number; y: number; width: number; height: number }

async function openPage(page: Page, width: number, route: string): Promise<void> {
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'pt'); });
    await page.setViewportSize({ width, height: 800 });
    await page.goto(route);
}

async function boxOf(locator: Locator): Promise<Box> {
    await expect(locator).toBeVisible();
    const box = await locator.boundingBox();
    if (!box) throw new Error('The element has no visible bounds');
    return box;
}

/** The menu slides in, so positions are only meaningful once its transition ends. */
async function waitForAnimations(page: Page): Promise<void> {
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
}

function centerX(box: Box): number {
    return box.x + box.width / 2;
}

function expectStackedWithSameWidth(boxes: Box[]): void {
    const [first] = boxes;
    boxes.forEach((box, index) => {
        expect(Math.abs(box.x - first.x)).toBeLessThanOrEqual(TOLERANCE_PX);
        expect(Math.abs(box.width - first.width)).toBeLessThanOrEqual(TOLERANCE_PX);
        if (index > 0) expect(box.y).toBeGreaterThanOrEqual(boxes[index - 1].y + boxes[index - 1].height);
    });
}

function mainButtons(page: Page): Locator[] {
    return ['Gerar Link', 'Visualizar', 'Limpar Conteúdo']
        .map((name) => page.getByRole('main').getByRole('button', { name, exact: true }));
}

for (const width of COMPACT_WIDTHS) {
    test(`create actions are stacked with one width at ${width}px`, async ({ page }) => {
        await openPage(page, width, 'create/');
        const buttons = mainButtons(page);
        expectStackedWithSameWidth(await Promise.all(buttons.map(boxOf)));
        await expect(buttons[0]).toHaveCSS('justify-content', 'center');
    });

    test(`the mode toggle matches the menu selectors at ${width}px`, async ({ page }) => {
        await openPage(page, width, 'create/');
        await page.getByRole('button', { name: 'Toggle menu', exact: true }).click();
        const toggle = page.getByRole('button', { name: /^Switch to (light|dark) mode$/ });
        const selectors = page.getByRole('combobox');
        const controls = [
            selectors.filter({ hasText: 'Criar' }).first(),
            page.getByRole('combobox', { name: 'Idioma', exact: true }),
            page.getByRole('combobox', { name: 'Tema', exact: true }),
            toggle,
        ];
        await waitForAnimations(page);
        const boxes = await Promise.all(controls.map(boxOf));
        expectStackedWithSameWidth(boxes);
        boxes.forEach((box) => expect(Math.abs(box.height - boxes[0].height)).toBeLessThanOrEqual(TOLERANCE_PX));

        const icon = await boxOf(toggle.locator('svg'));
        const button = boxes[boxes.length - 1];
        expect(Math.abs(icon.x + icon.width / 2 - (button.x + button.width / 2))).toBeLessThanOrEqual(TOLERANCE_PX);
    });
}

for (const width of DESKTOP_WIDTHS) {
    test(`create actions are centered and stacked with one size at ${width}px`, async ({ page }) => {
        await openPage(page, width, 'create/');
        const main = page.getByRole('main');
        const boxes = await Promise.all([
            main.locator('label[for="file-upload"]'),
            main.getByRole('button', { name: 'Gerar link a partir da URL', exact: true }),
            ...mainButtons(page),
        ].map(boxOf));
        expectStackedWithSameWidth(boxes);
        boxes.forEach((box) => expect(Math.abs(box.height - boxes[0].height)).toBeLessThanOrEqual(TOLERANCE_PX));

        const contentType = await boxOf(main.getByRole('combobox').first());
        expect(Math.abs(centerX(boxes[0]) - centerX(contentType))).toBeLessThanOrEqual(TOLERANCE_PX);
    });
}

for (const { route, actions } of STACKED_ACTIONS) {
    test(`${route} centers and stacks its actions on desktop`, async ({ page }) => {
        await openPage(page, DESKTOP_WIDTH, route);
        const controls = page.getByRole('button').or(page.getByRole('link'));
        const boxes = await Promise.all(actions.map((name) => boxOf(controls.and(page.getByText(name, { exact: true })))));
        expectStackedWithSameWidth(boxes);
        boxes.forEach((box) => expect(Math.abs(centerX(box) - DESKTOP_WIDTH / 2)).toBeLessThanOrEqual(CENTERING_TOLERANCE_PX));
    });
}

test('the mode toggle stays compact on desktop', async ({ page }) => {
    await openPage(page, DESKTOP_WIDTH, 'create/');
    const toggle = await boxOf(page.getByRole('button', { name: /^Switch to (light|dark) mode$/ }));
    expect(Math.abs(toggle.width - toggle.height)).toBeLessThanOrEqual(TOLERANCE_PX);
});
