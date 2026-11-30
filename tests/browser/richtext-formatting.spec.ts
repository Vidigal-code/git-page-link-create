import { expect, test, type Locator } from '@playwright/test';

const FONT_FAMILIES = [
    'Arial', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Georgia', 'Times New Roman',
    'Courier New', 'Segoe UI', 'Roboto', 'Poppins', 'Montserrat', 'Inter',
];
const EDITORS = [
    { route: 'create-links/', input: 'Bio', output: '.bio', title: 'Display name' },
    { route: 'create-jobs/', input: 'Job description', output: '.desc', title: 'Job title' },
];

async function expectFont(element: Locator, family: string): Promise<void> {
    await expect.poll(async () => element.evaluate((node) =>
        getComputedStyle(node).fontFamily.split(',')[0].replaceAll('"', '').trim(),
    )).toBe(family);
}

async function expectFormattedContent(content: Locator): Promise<void> {
    await expect(content.locator('strong').getByText('bold', { exact: true })).toBeVisible();
    await expect(content.locator('em').getByText('italic', { exact: true })).toHaveCSS('font-style', 'italic');
    for (const [index, family] of FONT_FAMILIES.entries()) {
        const fragment = content.getByText(`Font ${index + 1}`, { exact: true });
        await expectFont(fragment, family);
    }
    await expect(content.getByText('nested bold', { exact: true })).toHaveCSS('font-weight', /^(700|800|900)$/);
    await expect(content.getByText('nested italic', { exact: true })).toHaveCSS('font-style', 'italic');
    const compactFontAndBold = content.getByText('OI', { exact: true });
    await expectFont(compactFontAndBold, 'Arial');
    await expect(compactFontAndBold).toHaveCSS('font-weight', /^(700|800|900)$/);
    await expect(content).not.toContainText('/*');
    await expect(content).not.toContainText('**');
}

for (const editor of EDITORS) {
    test(`${editor.route} applies all twelve global font selections`, async ({ page, context }) => {
        await context.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
        await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
        await page.goto(editor.route);
        await page.getByLabel(editor.input, { exact: true }).fill('A complete paragraph');
        const content = page.frameLocator('iframe').locator(editor.output);
        for (const [index, family] of FONT_FAMILIES.entries()) {
            const fontId = index + 1;
            if (index > 0) {
                await page.getByRole('button', { name: new RegExp(`^${index} - `) }).click();
                await page.getByRole('button', { name: new RegExp(`^${fontId} - `) }).click();
            }
            await expectFont(content.getByText('A complete paragraph', { exact: true }), family);
        }
    });

    test(`${editor.route} preserves formatting and all font markers in preview and shared output`, async ({ page, context }) => {
        await context.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
        await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
        await page.goto(editor.route);
        await page.getByLabel(editor.title, { exact: true }).fill('Formatting example');
        if (editor.route === 'create-jobs/') {
            await page.getByLabel('Apply URL', { exact: true }).fill('https://example.com/apply');
        }
        const markers = FONT_FAMILIES.map((_, index) => `/*${index + 1}*Font ${index + 1}*/`).join('\n');
        await page.getByLabel(editor.input, { exact: true }).fill(
            `**bold** /*italic*/\n${markers}\n/*12***nested bold** /*nested italic*/*/\n/*1**OI**/`,
        );
        await expectFormattedContent(page.frameLocator('iframe').locator(editor.output));
        await page.getByRole('button', { name: 'Generate final HTML', exact: true }).click();
        await page.getByRole('button', { name: 'Generate render-all link', exact: true }).click();
        const sharedUrl = await page.getByLabel('Generated render-all link', { exact: true }).inputValue();
        const sharedPage = await context.newPage();
        await sharedPage.goto(sharedUrl);
        await expectFormattedContent(sharedPage.frameLocator('iframe').locator(editor.output));
    });
}
