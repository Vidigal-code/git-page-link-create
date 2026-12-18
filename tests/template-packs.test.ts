import { afterEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createTemplatePackLoader, getTemplatePackPath } from '../src/shared/lib/templateLoader';
import { loadTemplateById, loadTemplatesLinks } from '../src/shared/lib/templateslinks/loadTemplates';
import { loadTemplatesJob } from '../src/shared/lib/templatesjob/loadTemplates';
import { loadTemplatesPortfolio } from '../src/shared/lib/templatesportfolio/loadTemplates';

const PUBLIC_DIRECTORY = join(process.cwd(), 'public');
const PACKS = [
    { directory: 'templateslinks', shapeKey: 'avatarShape' },
    { directory: 'templatesjob', shapeKey: 'imageShape' },
    { directory: 'templatesportfolio', shapeKey: 'imageShape' },
];
const TEMPLATE_KEYS = ['id', 'name', 'description', 'layout', 'effects', 'modes'];
const PALETTE_KEYS = ['background', 'surface', 'text', 'mutedText', 'primary', 'primaryText', 'border', 'chip', 'shadow'];
const STYLES = ['stacked', 'glass', 'minimal', 'grid'];
const SHAPES = ['circle', 'rounded', 'square'];
const BACKGROUND_EFFECTS = ['aurora', 'mesh', 'grid', 'stars', 'waves', 'spotlight'];
const HOVER_EFFECTS = ['lift', 'glow', 'outline', 'pulse'];
const CAMEL_CASE = /^[a-z][a-zA-Z0-9]*$/;
const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CSS_COLOR = /^(?:#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i;
/** WCAG AA threshold for normal text. */
const MIN_TEXT_CONTRAST = 4.5;
/** Templates from this position on use opaque hex colors authored against the contrast threshold. */
const FIRST_CONTRAST_CHECKED_POSITION = 21;

interface Palette { [key: string]: string }
interface PackTemplate {
    id: string;
    name: string;
    description: string;
    layout: { style: string; containerMaxWidth: number; [shape: string]: unknown };
    effects: { backgroundEffect: string; hoverEffect: string };
    modes: { light: Palette; dark: Palette };
}

function readPack(directory: string): { file: string; template: PackTemplate }[] {
    const pack: unknown = JSON.parse(readFileSync(join(PUBLIC_DIRECTORY, getTemplatePackPath(directory)), 'utf8'));
    assert.ok(Array.isArray(pack), directory);
    return (pack as PackTemplate[]).map((template, index) => ({ file: `${directory} #${index + 1} (${template.id})`, template }));
}

function collectKeys(value: unknown): string[] {
    if (typeof value !== 'object' || value === null) return [];
    return Object.entries(value).flatMap(([key, nested]) => [key, ...collectKeys(nested)]);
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

for (const { directory, shapeKey } of PACKS) {
    describe(`${directory} template pack`, () => {
        const pack = readPack(directory);

        test('ships templates in the single file the loader requests', () => {
            assert.ok(pack.length > 0);
        });

        test('uses unique kebab-case ids and unique names', () => {
            const ids = pack.map(({ template }) => template.id);
            const names = pack.map(({ template }) => template.name);
            assert.equal(new Set(ids).size, ids.length);
            assert.equal(new Set(names).size, names.length);
            for (const id of ids) assert.match(id, KEBAB_CASE);
        });

        test('names every property in camelCase', () => {
            for (const { file, template } of pack) {
                for (const key of collectKeys(template)) assert.match(key, CAMEL_CASE, `${file}: ${key}`);
            }
        });

        test('follows the template structure with a light and a dark palette', () => {
            for (const { file, template } of pack) {
                assert.deepEqual(Object.keys(template), TEMPLATE_KEYS, file);
                assert.ok(template.name.trim().length > 0, file);
                assert.ok(template.description.trim().length > 0, file);
                assert.ok(STYLES.includes(template.layout.style), file);
                assert.ok(SHAPES.includes(String(template.layout[shapeKey])), file);
                assert.ok(Number.isInteger(template.layout.containerMaxWidth) && template.layout.containerMaxWidth > 0, file);
                assert.ok(BACKGROUND_EFFECTS.includes(template.effects.backgroundEffect), file);
                assert.ok(HOVER_EFFECTS.includes(template.effects.hoverEffect), file);
                assert.deepEqual(Object.keys(template.modes), ['light', 'dark'], file);

                for (const palette of Object.values(template.modes)) {
                    assert.deepEqual(Object.keys(palette), PALETTE_KEYS, file);
                    for (const key of PALETTE_KEYS.filter((name) => name !== 'shadow')) {
                        assert.match(palette[key], CSS_COLOR, `${file}: ${key}`);
                    }
                    assert.ok(palette.shadow.trim().length > 0, file);
                }
                assert.notDeepEqual(template.modes.light, template.modes.dark, file);
            }
        });

        test('keeps readable contrast in both modes of the newer templates', () => {
            const readablePairs = [
                ['text', 'background'], ['text', 'surface'], ['mutedText', 'surface'], ['mutedText', 'background'],
                ['primaryText', 'primary'], ['primary', 'chip'],
            ];
            for (const { file, template } of pack.slice(FIRST_CONTRAST_CHECKED_POSITION - 1)) {
                for (const [mode, palette] of Object.entries(template.modes)) {
                    for (const [foreground, background] of readablePairs) {
                        const ratio = contrastRatio(palette[foreground], palette[background]);
                        assert.ok(ratio >= MIN_TEXT_CONTRAST, `${file} ${mode}: ${foreground} on ${background} is ${ratio.toFixed(2)}`);
                    }
                }
            }
        });

        test('uses a lighter background in light mode than in dark mode of the newer templates', () => {
            for (const { file, template } of pack.slice(FIRST_CONTRAST_CHECKED_POSITION - 1)) {
                const { light, dark } = template.modes;
                assert.ok(relativeLuminance(light.background) > relativeLuminance(dark.background), file);
            }
        });
    });
}

describe('template pack loader', () => {
    const originalFetch = globalThis.fetch;
    let requestedUrls: string[] = [];

    function stubFetch(respond: (url: string) => Response): void {
        requestedUrls = [];
        globalThis.fetch = async (input) => {
            const url = String(input);
            requestedUrls.push(url);
            return respond(url);
        };
    }

    afterEach(() => { globalThis.fetch = originalFetch; });

    test('fetches the pack file once and reuses the result', async () => {
        stubFetch((url) => Response.json([{ id: url }, { id: 'second' }]));
        const load = createTemplatePackLoader<{ id: string }>('templatesjob');

        const first = await load();
        const second = await load();

        assert.equal(second, first);
        assert.deepEqual(requestedUrls.map((url) => url.slice(url.indexOf('/layouts/'))), ['/layouts/templatesjob/templates.json']);
        assert.deepEqual(first.map((template) => template.id), [requestedUrls[0], 'second']);
    });

    test('reports a failed request and retries on the next call', async () => {
        stubFetch(() => new Response(null, { status: 404 }));
        const load = createTemplatePackLoader<{ id: string }>('templateslinks');

        await assert.rejects(load(), /Failed to load template pack: \/layouts\/templateslinks\/templates\.json \(status 404\)/);

        stubFetch(() => Response.json([{ id: 'recovered' }]));
        assert.deepEqual(await load(), [{ id: 'recovered' }]);
    });

    test('rejects a pack file that is not a list', async () => {
        stubFetch(() => Response.json({ id: 'single' }));
        const load = createTemplatePackLoader<{ id: string }>('templatesportfolio');

        await assert.rejects(load(), new TypeError('Template pack is not a list: /layouts/templatesportfolio/templates.json'));
    });

    test('each page loader reads its own pack and finds templates by id', async () => {
        stubFetch((url) => Response.json([{ id: url.split('/layouts/')[1] }]));

        const [links, jobs, portfolios] = await Promise.all([loadTemplatesLinks(), loadTemplatesJob(), loadTemplatesPortfolio()]);

        assert.equal(links[0].id, 'templateslinks/templates.json');
        assert.equal(jobs[0].id, 'templatesjob/templates.json');
        assert.equal(portfolios[0].id, 'templatesportfolio/templates.json');
        assert.equal((await loadTemplateById('templateslinks/templates.json'))?.id, 'templateslinks/templates.json');
        assert.equal(await loadTemplateById('missing'), null);
    });
});
