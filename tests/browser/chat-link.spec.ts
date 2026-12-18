import { expect, test, type Locator, type Page } from '@playwright/test';

async function openChat(page: Page): Promise<{ editor: Locator; messages: Locator }> {
    await page.context().route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('chat-link/');
    await page.getByRole('textbox', { name: 'Your name', exact: true }).fill('Ana');
    const editor = page.getByRole('textbox', { name: 'Message', exact: true });
    await editor.click();
    return { editor, messages: page.getByRole('main').locator('p', { hasText: /^(first|second|line one)/ }) };
}

test('pressing Enter sends the message and keeps the caret in an empty composer', async ({ page }) => {
    const { editor, messages } = await openChat(page);

    await page.keyboard.type('first message');
    await page.keyboard.press('Enter');

    await expect(editor).toHaveText('');
    await expect(messages.filter({ hasText: 'first message' })).toHaveCount(1);
    await expect(editor).toBeFocused();

    await page.keyboard.type('second message');
    await page.keyboard.press('Enter');

    await expect(messages.filter({ hasText: 'second message' })).toHaveCount(1);
    await expect(messages.filter({ hasText: 'first message' })).toHaveCount(1);
});

test('Shift+Enter breaks the line without sending', async ({ page }) => {
    const { editor } = await openChat(page);

    await page.keyboard.type('line one');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type('line two');

    await expect(editor.locator('br')).toHaveCount(1);
    await expect(editor).toContainText('line one');
    await expect(editor).toContainText('line two');
    await expect(page.getByText('No messages yet', { exact: false })).toBeVisible();
});

test('Enter inside a list adds an item instead of sending', async ({ page }) => {
    const { editor } = await openChat(page);

    await page.getByRole('toolbar').getByRole('button', { name: 'Bulleted list', exact: true }).click();
    await page.keyboard.type('item one');
    await page.keyboard.press('Enter');
    await page.keyboard.type('item two');

    await expect(editor.locator('li')).toHaveCount(2);
});

test('Enter with an empty message sends nothing', async ({ page }) => {
    const { editor } = await openChat(page);

    await page.keyboard.press('Enter');

    await expect(editor).toHaveText('');
    await expect(page.getByRole('main').getByRole('button', { name: 'Send', exact: true })).toBeDisabled();
});
