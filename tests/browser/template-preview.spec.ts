import { expect, test } from '@playwright/test';

const TEMPLATE_ROUTES = ['create-links/', 'create-jobs/', 'create-portfolio/'];
const THEME_ATTRIBUTE = 'data-theme';

test.use({ colorScheme: 'light' });

for (const route of TEMPLATE_ROUTES) {
    test(`${route} live preview switches between light and dark themes`, async ({ page, context }) => {
        await context.route('https://fonts.googleapis.com/**', (request) => request.fulfill({ contentType: 'text/css', body: '' }));
        await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
        await page.goto(route);

        const preview = page.getByRole('main').frameLocator('iframe');
        const root = preview.locator('html');
        const toggle = preview.getByRole('button', { name: 'Switch to dark mode', exact: true });

        await expect(root).toHaveAttribute(THEME_ATTRIBUTE, 'light');
        const lightBackground = await preview.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor);

        await toggle.click();

        await expect(root).toHaveAttribute(THEME_ATTRIBUTE, 'dark');
        await expect(preview.getByRole('button', { name: 'Switch to light mode', exact: true })).toBeVisible();
        await expect(preview.locator('body')).not.toHaveCSS('background-color', lightBackground);
    });
}
