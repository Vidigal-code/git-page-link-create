import { expect, test } from '@playwright/test';

const VIEWPORT_WIDTHS = [320, 375, 768, 1024, 1280];
const MAIN_ROUTES = [
    '', 'create/', 'create-links/', 'create-jobs/', 'create-portfolio/', 'chat-link/', 'shorturl-create/',
];
const TEMPLATE_ROUTES = ['create-links/', 'create-jobs/', 'create-portfolio/'];
const HIGH_DENSITY_SCREEN = { viewport: { width: 412, height: 968 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true };
const CONTENT_ELEMENTS = 'input,textarea,select,button,iframe,img,video,audio,h1,h2,h3,p,a';

for (const width of VIEWPORT_WIDTHS) {
    test(`main pages keep visible content within the ${width}px viewport`, async ({ page, context }) => {
        await context.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
        await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
        await page.setViewportSize({ width, height: 800 });

        for (const route of MAIN_ROUTES) {
            await page.goto(route || './');
            const main = page.getByRole('main');
            await expect(main.locator('input,textarea,select,button,a').first()).toBeVisible();
            if (TEMPLATE_ROUTES.includes(route)) {
                await expect(main.locator('iframe')).toBeVisible();
            }
            const bounds = await main.evaluate((element, selector) => {
                const viewportWidth = document.documentElement.clientWidth;
                const outsideViewport = Array.from(element.querySelectorAll<HTMLElement>(selector))
                    .filter((node) => {
                        const rectangle = node.getBoundingClientRect();
                        return node.checkVisibility() && rectangle.width > 0
                            && (rectangle.left < -1 || rectangle.right > viewportWidth + 1);
                    })
                    .map((node) => ({ tag: node.tagName, text: node.textContent?.slice(0, 80) }));
                return { viewportWidth, documentWidth: document.documentElement.scrollWidth, outsideViewport };
            }, CONTENT_ELEMENTS);

            expect(bounds.outsideViewport, `${route || 'home'} at ${width}px`).toEqual([]);
            expect(bounds.documentWidth, `${route || 'home'} document width`).toBeLessThanOrEqual(bounds.viewportWidth);
        }
    });
}

test.describe('on a high density phone screen', () => {
    test.use(HIGH_DENSITY_SCREEN);

    test('template previews lay out on the full width and height of their frame', async ({ page, context }) => {
        await context.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));

        for (const route of TEMPLATE_ROUTES) {
            await page.goto(route);
            const frame = page.getByRole('main').locator('iframe');
            await expect(frame).toBeVisible();
            await expect(page.frameLocator('iframe').locator('body')).toBeVisible();

            const sizes = await frame.evaluate((element: HTMLIFrameElement) => ({
                frame: [element.clientWidth, element.clientHeight],
                document: [element.contentWindow?.innerWidth, element.contentWindow?.innerHeight],
            }));

            expect(sizes.document, `${route} preview viewport`).toEqual(sizes.frame);
        }
    });
});
