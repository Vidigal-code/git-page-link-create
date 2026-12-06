import test, { afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
    DEFAULT_LAYOUTS_CONFIG,
    URL_LENGTH_KINDS,
    getLayoutsConfig,
    loadLayoutsConfig,
    parseLayoutsConfig,
} from '../src/shared/lib/layoutsConfig';
import {
    getDefaultThemeId,
    getHideThemeSelector,
    getInitialThemeId,
    getMaxUrlLength,
    getOppositeModeThemeId,
    getShortUrlRedirectDelaySeconds,
    loadAvailableThemes,
    loadTheme,
    saveThemeId,
} from '../src/shared/lib/theme';

const LAYOUTS_DIRECTORY = resolve('public/layouts');
const rawConfig: unknown = JSON.parse(readFileSync(resolve(LAYOUTS_DIRECTORY, 'config.json'), 'utf8'));

function collectKeys(value: unknown): string[] {
    if (Array.isArray(value)) return value.flatMap(collectKeys);
    if (typeof value !== 'object' || value === null) return [];
    return Object.entries(value).flatMap(([key, child]) => [key, ...collectKeys(child)]);
}

afterEach(() => mock.restoreAll());

test('the published configuration uses camelCase keys and survives validation unchanged', () => {
    for (const key of collectKeys(rawConfig)) assert.match(key, /^[a-z][a-zA-Z0-9]*$/, key);
    assert.deepEqual(JSON.parse(JSON.stringify(parseLayoutsConfig(rawConfig))), rawConfig);
});

test('every catalog entry is unique, points to an existing template and matches its mode', () => {
    const { themes, defaultTheme } = parseLayoutsConfig(rawConfig);
    assert.equal(new Set(themes.map((theme) => theme.id)).size, themes.length);
    assert.ok(themes.some((theme) => theme.id === defaultTheme));
    for (const theme of themes) {
        const file = resolve(LAYOUTS_DIRECTORY, theme.file);
        assert.ok(existsSync(file), theme.file);
        const template = JSON.parse(readFileSync(file, 'utf8')) as { id: string; mode: string };
        assert.equal(template.id, theme.id);
        assert.equal(template.mode, theme.mode);
    }
});

test('each theme family pairs exactly one light and one dark theme', () => {
    const { themes } = parseLayoutsConfig(rawConfig);
    const families = new Set(themes.flatMap((theme) => theme.family ?? []));
    assert.ok(families.size > 0);
    for (const family of families) {
        assert.deepEqual(themes.filter((theme) => theme.family === family).map((theme) => theme.mode).sort(), ['dark', 'light'], family);
    }
});

test('invalid or missing fields fall back to safe defaults', () => {
    assert.deepEqual(parseLayoutsConfig(null), DEFAULT_LAYOUTS_CONFIG);
    assert.deepEqual(parseLayoutsConfig([]), DEFAULT_LAYOUTS_CONFIG);

    const config = parseLayoutsConfig({
        hideThemeSelector: 'yes', defaultLanguage: ' ', defaultTheme: 7, shortUrlRedirectDelaySeconds: 'soon',
        maxUrlLength: { default: -1, pdf: 500, video: 1.5, unknown: 9 },
        themes: [
            { id: 'a-dark', name: 'A', file: 'templates/a.json', mode: 'dark', family: 'a', author: '' },
            { id: 'missing-file', name: 'B', mode: 'dark' },
            { id: 'bad-mode', name: 'C', file: 'templates/c.json', mode: 'sepia' },
            'not-a-theme',
        ],
    });

    assert.equal(config.hideThemeSelector, false);
    assert.equal(config.defaultLanguage, DEFAULT_LAYOUTS_CONFIG.defaultLanguage);
    assert.equal(config.defaultTheme, DEFAULT_LAYOUTS_CONFIG.defaultTheme);
    assert.equal(config.shortUrlRedirectDelaySeconds, DEFAULT_LAYOUTS_CONFIG.shortUrlRedirectDelaySeconds);
    assert.deepEqual(config.maxUrlLength, { default: DEFAULT_LAYOUTS_CONFIG.maxUrlLength.default, pdf: 500 });
    assert.deepEqual(config.themes.map((theme) => theme.id), ['a-dark']);
    assert.equal(config.themes[0].author, undefined);
});

test('the redirect delay is clamped to a whole number of seconds within its bounds', () => {
    assert.equal(parseLayoutsConfig({ shortUrlRedirectDelaySeconds: -3 }).shortUrlRedirectDelaySeconds, 0);
    assert.equal(parseLayoutsConfig({ shortUrlRedirectDelaySeconds: 12.9 }).shortUrlRedirectDelaySeconds, 12);
    assert.equal(parseLayoutsConfig({ shortUrlRedirectDelaySeconds: 600 }).shortUrlRedirectDelaySeconds, 60);
});

test('a failed load is reported, keeps the defaults and is retried; a successful load is shared', async () => {
    const logged = mock.method(console, 'error', () => undefined);
    const fetchMock = mock.method(globalThis, 'fetch', async () => new Response('missing', { status: 404 }));

    assert.deepEqual(await loadLayoutsConfig(), DEFAULT_LAYOUTS_CONFIG);
    assert.equal(logged.mock.callCount(), 1);
    assert.equal(getMaxUrlLength('pdf'), DEFAULT_LAYOUTS_CONFIG.maxUrlLength.default);
    assert.equal(getOppositeModeThemeId('matrix-dark'), null);

    const withOverride = { ...(rawConfig as object), maxUrlLength: { default: 1000, pdf: 250 }, shortUrlRedirectDelaySeconds: 9 };
    fetchMock.mock.mockImplementation(async () => Response.json(withOverride));
    const [first, second] = await Promise.all([loadLayoutsConfig(), loadLayoutsConfig()]);

    assert.equal(first, second);
    assert.equal(getLayoutsConfig(), first);
    assert.equal(fetchMock.mock.callCount(), 2);
    assert.match(String(fetchMock.mock.calls[1].arguments[0]), /\/layouts\/config\.json$/);
    assert.equal(getMaxUrlLength(), 1000);
    assert.equal(getMaxUrlLength('pdf'), 250);
    for (const kind of URL_LENGTH_KINDS.filter((item) => item !== 'pdf')) assert.equal(getMaxUrlLength(kind), 1000);
    assert.equal(getShortUrlRedirectDelaySeconds(), 9);
    assert.equal(getOppositeModeThemeId('matrix-dark'), 'matrix-light');
    assert.equal(getOppositeModeThemeId('matrix-light'), 'matrix-dark');
    assert.equal(getOppositeModeThemeId('default'), null);
    assert.equal(getOppositeModeThemeId('unknown'), null);
});

function serveTemplates(): ReturnType<typeof mock.method<typeof globalThis, 'fetch'>> {
    return mock.method(globalThis, 'fetch', async (input: RequestInfo | URL) => {
        const file = /\/layouts\/(templates\/[\w-]+\.json)$/.exec(String(input))?.[1];
        const path = file ? resolve(LAYOUTS_DIRECTORY, file) : '';
        return path && existsSync(path) ? new Response(readFileSync(path, 'utf8')) : new Response('missing', { status: 404 });
    });
}

test('loading fails when the default theme itself is unavailable', async () => {
    mock.method(console, 'error', () => undefined);
    mock.method(globalThis, 'fetch', async () => new Response('missing', { status: 503 }));

    await assert.rejects(loadTheme(getDefaultThemeId()), /status 503/);
});

test('themes load from the catalog file once and expose the configured defaults', async () => {
    const fetchMock = serveTemplates();

    assert.equal((await loadAvailableThemes()).length, getLayoutsConfig().themes.length);
    assert.equal((await loadTheme('github-light')).id, 'github-light');
    assert.equal((await loadTheme('github-light')).id, 'github-light');
    assert.equal(fetchMock.mock.callCount(), 1);
    assert.equal(getDefaultThemeId(), 'aurora-dark');
    assert.equal(await getInitialThemeId(), 'aurora-dark');
    assert.equal(getHideThemeSelector(), false);
    assert.doesNotThrow(() => saveThemeId('github-light'));
});

test('an unavailable theme is reported and replaced by the default theme', async () => {
    const logged = mock.method(console, 'error', () => undefined);
    serveTemplates();

    assert.equal((await loadTheme('not-in-catalog')).id, 'aurora-dark');
    assert.equal(logged.mock.callCount(), 1);
});
