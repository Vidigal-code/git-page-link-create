import { expect, test, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { selectOption } from './select';

const FONT_FAMILIES = [
    'Arial', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Georgia', 'Times New Roman',
    'Courier New', 'Segoe UI', 'Roboto', 'Poppins', 'Montserrat', 'Inter',
];
const EDITORS = [
    { route: 'create-links/', input: 'Bio', output: '.bio', title: 'Display name' },
    { route: 'create-jobs/', input: 'Job description', output: '.desc', title: 'Job title' },
];
const PARAGRAPH = 'Formatted paragraph';
const LIST_ITEM = 'First item';
const HEADING = 'Section heading';

async function expectFont(element: Locator, family: string): Promise<void> {
    await expect.poll(async () => element.evaluate((node) =>
        getComputedStyle(node).fontFamily.split(',')[0].replaceAll('"', '').trim(),
    )).toBe(family);
}

async function openEditor(page: Page, route: string): Promise<void> {
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
    await page.goto(route);
}

function toolbarButton(page: Page, name: string): Locator {
    return page.getByRole('toolbar').getByRole('button', { name, exact: true });
}

async function expectFormattedContent(content: FrameLocator | Locator): Promise<void> {
    const paragraph = content.locator('p', { hasText: PARAGRAPH }).first();
    await expect(paragraph).toHaveCSS('text-align', 'center');
    const styled = paragraph.locator('strong em u s, strong em s u, s u, u s').first();
    await expect(styled).toContainText(PARAGRAPH);
    await expect(content.locator('strong').getByText(PARAGRAPH)).toBeVisible();
    await expect(content.locator('em').getByText(PARAGRAPH)).toHaveCSS('font-style', 'italic');
    await expect(content.locator('u', { hasText: PARAGRAPH }).first()).toHaveCSS('text-decoration-line', /underline/);
    await expect(content.locator('s', { hasText: PARAGRAPH }).first()).toHaveCSS('text-decoration-line', /line-through/);
    const span = content.locator('span', { hasText: PARAGRAPH }).first();
    await expectFont(span, 'Georgia');
    await expect(span).toHaveCSS('font-size', '24px');
    await expect(span).toHaveCSS('color', 'rgb(255, 0, 0)');
    await expect(content.locator('mark', { hasText: PARAGRAPH }).first()).toHaveCSS('background-color', 'rgb(0, 255, 255)');
    await expect(content.locator('ul li').getByText(LIST_ITEM, { exact: true })).toBeVisible();
    await expect(content.locator('h2').getByText(HEADING, { exact: true })).toBeVisible();
}

async function formatDocument(page: Page, input: string): Promise<void> {
    const editor = page.getByRole('textbox', { name: input, exact: true });
    await editor.click();
    await page.keyboard.type(PARAGRAPH);
    await page.keyboard.press('ControlOrMeta+a');
    for (const name of ['Bold', 'Italic', 'Underline', 'Strikethrough']) {
        await toolbarButton(page, name).click();
        await expect(toolbarButton(page, name)).toHaveAttribute('aria-pressed', 'true');
    }
    await selectOption(page.getByRole('combobox', { name: 'Font', exact: true }), '5');
    await selectOption(page.getByRole('combobox', { name: 'Font size', exact: true }), '24px');
    await page.getByLabel('Text color', { exact: true }).fill('#ff0000');
    await page.getByLabel('Highlight color', { exact: true }).fill('#00ffff');
    await toolbarButton(page, 'Align center').click();
    await expect(toolbarButton(page, 'Align center')).toHaveAttribute('aria-pressed', 'true');

    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await toolbarButton(page, 'Clear formatting').click();
    await toolbarButton(page, 'Align left').click();
    await page.keyboard.type(LIST_ITEM);
    await toolbarButton(page, 'Bulleted list').click();
    await expect(toolbarButton(page, 'Bulleted list')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await page.keyboard.type(HEADING);
    await selectOption(page.getByRole('combobox', { name: 'Paragraph style', exact: true }), 'heading2');
    await expect(editor.locator('h2')).toHaveText(HEADING);
}

for (const editor of EDITORS) {
    test(`${editor.route} applies all twelve fonts from the toolbar`, async ({ page, context }) => {
        await context.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
        await openEditor(page, editor.route);
        const textbox = page.getByRole('textbox', { name: editor.input, exact: true });
        await textbox.click();
        await page.keyboard.type(PARAGRAPH);
        await page.keyboard.press('ControlOrMeta+a');
        const content = page.frameLocator('iframe').locator(editor.output);
        const fontSelect = page.getByRole('combobox', { name: 'Font', exact: true });
        for (const [index, family] of FONT_FAMILIES.entries()) {
            await selectOption(fontSelect, String(index + 1));
            await expect(fontSelect).toHaveAttribute('data-value', String(index + 1));
            await expectFont(content.getByText(PARAGRAPH, { exact: true }), family);
        }
        await selectOption(fontSelect, '');
        await expect(content.locator('span[style*="font-family"]')).toHaveCount(0);
    });

    test(`${editor.route} formats text with the toolbar and keeps it in the shared output`, async ({ page, context }) => {
        await context.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
        await openEditor(page, editor.route);
        await page.getByLabel(editor.title, { exact: true }).fill('Formatting example');
        if (editor.route === 'create-jobs/') {
            await page.getByLabel('Apply URL', { exact: true }).fill('https://example.com/apply');
        }
        await formatDocument(page, editor.input);
        await expectFormattedContent(page.frameLocator('iframe').locator(editor.output));

        await page.getByRole('button', { name: 'Generate final HTML', exact: true }).click();
        await page.getByRole('button', { name: 'Generate render-all link', exact: true }).click();
        const sharedUrl = await page.getByLabel('Generated render-all link', { exact: true }).inputValue();
        const sharedPage = await context.newPage();
        await sharedPage.goto(sharedUrl);
        await expectFormattedContent(sharedPage.frameLocator('iframe').locator(editor.output));
    });
}

test('create-jobs/ requires a description with visible text', async ({ page }) => {
    await openEditor(page, 'create-jobs/');
    await page.getByLabel('Job title', { exact: true }).fill('Formatting example');
    await page.getByLabel('Apply URL', { exact: true }).fill('https://example.com/apply');
    const editor = page.getByRole('textbox', { name: 'Job description', exact: true });
    await editor.click();
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Generate final HTML', exact: true }).click();
    await expect(page.getByText('Please fill the job description.')).toBeVisible();
});
