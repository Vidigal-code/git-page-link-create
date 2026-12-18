import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseLayoutsConfig } from '../src/shared/lib/layoutsConfig';

const LAYOUTS_DIRECTORY = resolve('public/layouts');
const CAMEL_CASE = /^[a-z][a-zA-Z0-9]*$/;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;
/** WCAG AA threshold for normal text. */
const MIN_TEXT_CONTRAST = 4.5;
/** Families that predate the contrast requirement and keep their original palettes. */
const LEGACY_FAMILIES = new Set(['matrix', 'github', 'cyberpunk', 'aurora', 'nord', 'sunset', 'mono']);
const SURFACE_COLORS = ['background', 'cardBackground'];
const READABLE_COLORS = ['primary', 'secondary', 'text', 'textSecondary', 'error', 'success'];

interface SiteTheme {
    id: string;
    mode: string;
    colors: Record<string, string>;
    [section: string]: unknown;
}

const { themes: catalog } = parseLayoutsConfig(JSON.parse(readFileSync(resolve(LAYOUTS_DIRECTORY, 'config.json'), 'utf8')));
const themes = catalog.map((entry) => ({
    entry,
    theme: JSON.parse(readFileSync(resolve(LAYOUTS_DIRECTORY, entry.file), 'utf8')) as SiteTheme,
}));
const familyThemes = themes.filter(({ entry }) => entry.family && !LEGACY_FAMILIES.has(entry.family));

function collectKeyPaths(value: unknown, prefix = ''): string[] {
    if (typeof value !== 'object' || value === null) return [];
    return Object.entries(value).flatMap(([key, nested]) => [`${prefix}${key}`, ...collectKeyPaths(nested, `${prefix}${key}.`)]);
}

function relativeLuminance(hexColor: string): number {
    const [red, green, blue] = [1, 3, 5]
        .map((start) => Number.parseInt(hexColor.slice(start, start + 2), 16) / 255)
        .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(first: string, second: string): number {
    const [lighter, darker] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
    return (lighter + 0.05) / (darker + 0.05);
}

describe('site themes', () => {
    test('every theme names its properties in camelCase', () => {
        for (const { entry, theme } of themes) {
            for (const keyPath of collectKeyPaths(theme)) {
                assert.match(keyPath.split('.').at(-1) ?? '', CAMEL_CASE, `${entry.id}: ${keyPath}`);
            }
        }
    });

    test('every theme of a family defines the same properties as its counterpart', () => {
        for (const { entry, theme } of themes.filter((item) => item.entry.family)) {
            const counterpart = themes.find((item) => item.entry.family === entry.family && item.entry.mode !== entry.mode);
            assert.ok(counterpart, entry.id);
            assert.deepEqual(collectKeyPaths(theme).sort(), collectKeyPaths(counterpart.theme).sort(), entry.id);
        }
    });

    test('newer families keep readable contrast on every surface', () => {
        assert.ok(familyThemes.length > 0);
        for (const { entry, theme } of familyThemes) {
            for (const surface of SURFACE_COLORS) {
                for (const color of READABLE_COLORS) {
                    assert.match(theme.colors[color], HEX_COLOR, `${entry.id}: ${color}`);
                    const ratio = contrastRatio(theme.colors[color], theme.colors[surface]);
                    assert.ok(ratio >= MIN_TEXT_CONTRAST, `${entry.id}: ${color} on ${surface} is ${ratio.toFixed(2)}`);
                }
            }
        }
    });

    test('newer families use a light background in light mode and a dark one in dark mode', () => {
        for (const { entry, theme } of familyThemes) {
            const counterpart = familyThemes.find((item) => item.entry.family === entry.family && item.entry.mode !== entry.mode);
            assert.ok(counterpart, entry.id);
            const [light, dark] = entry.mode === 'light' ? [theme, counterpart.theme] : [counterpart.theme, theme];
            assert.ok(relativeLuminance(light.colors.background) > relativeLuminance(dark.colors.background), entry.id);
        }
    });
});
