import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';

function markdownHash(content: string): string {
    return `#d=m-${gzipSync(content).toString('base64url')}`;
}

for (const route of ['r/', 'ra/']) {
    test(`${route} updates content when only the hash changes`, async ({ page }) => {
        await page.goto(`${route}${markdownHash('# First document')}`);
        await expect(page.getByRole('heading', { name: 'First document', exact: true })).toBeVisible();

        await page.evaluate((hash) => { window.location.hash = hash; }, markdownHash('# Second document'));

        await expect(page.getByRole('heading', { name: 'Second document', exact: true })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'First document', exact: true })).toHaveCount(0);
    });

    test(`${route} restores documents through back and forward hash navigation`, async ({ page }) => {
        await page.goto(`${route}${markdownHash('# First history document')}`);
        await expect(page.getByRole('heading', { name: 'First history document', exact: true })).toBeVisible();
        await page.evaluate((hash) => { window.location.hash = hash; }, markdownHash('# Second history document').replace('#d=', '#data='));
        await expect(page.getByRole('heading', { name: 'Second history document', exact: true })).toBeVisible();

        await page.goBack();
        await expect(page.getByRole('heading', { name: 'First history document', exact: true })).toBeVisible();
        await page.goForward();
        await expect(page.getByRole('heading', { name: 'Second history document', exact: true })).toBeVisible();
    });

    test(`${route} recovers from invalid and removed hashes without stale content`, async ({ page }) => {
        await page.goto(`${route}${markdownHash('# Before invalid hash')}`);
        await expect(page.getByRole('heading', { name: 'Before invalid hash', exact: true })).toBeVisible();
        await page.evaluate(() => { window.location.hash = '#d=invalid'; });
        await expect(page.getByRole('heading', { name: 'Before invalid hash', exact: true })).toHaveCount(0);
        await page.evaluate((hash) => { window.location.hash = hash; }, markdownHash('# Recovered document'));
        await expect(page.getByRole('heading', { name: 'Recovered document', exact: true })).toBeVisible();
        await page.evaluate(() => { window.location.hash = ''; });
        await expect(page.getByRole('heading', { name: 'Recovered document', exact: true })).toHaveCount(0);
    });

    test(`${route} switches between sandboxed HTML and sanitized Markdown`, async ({ page }) => {
        const htmlHash = `#d=h-${gzipSync('<h1>Embedded document</h1>').toString('base64url')}`;
        await page.goto(`${route}${htmlHash}`);
        await expect(page.frameLocator('iframe').getByRole('heading', { name: 'Embedded document' })).toBeVisible();
        await page.evaluate((hash) => { window.location.hash = hash; }, markdownHash('# Markdown document\n\n<img src="x" onerror="alert(1)">'));
        await expect(page.getByRole('heading', { name: 'Markdown document', exact: true })).toBeVisible();
        await expect(page.locator('iframe')).toHaveCount(0);
        await expect(page.locator('[onerror]')).toHaveCount(0);
    });
}
