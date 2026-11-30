import { defineConfig } from '@playwright/test';
import { APP_URL } from './tests/browser/server-config';

const DEFAULT_TEST_RUN_TIMEOUT_MS = 10 * 60 * 1000;

export default defineConfig({
    testDir: './tests/browser',
    forbidOnly: Boolean(process.env.CI),
    workers: process.env.CI ? 1 : undefined,
    globalTimeout: Number(process.env.E2E_TIMEOUT_MS ?? DEFAULT_TEST_RUN_TIMEOUT_MS),
    retries: 0,
    use: {
        baseURL: APP_URL,
        browserName: 'chromium',
        launchOptions: {
            executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
        },
        trace: 'retain-on-failure',
    },
    webServer: {
        command: 'node --import tsx tests/browser/serve-export.ts',
        url: APP_URL,
        reuseExistingServer: false,
    },
});
