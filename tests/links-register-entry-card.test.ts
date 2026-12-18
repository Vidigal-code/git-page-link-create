import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import theme from '../public/layouts/templates/matrix-dark.json';
import { I18nProvider } from '../src/shared/lib/i18n';
import { LinksRegisterEntryCard } from '../src/features/links-register/ui/LinksRegisterEntryCard';
import type { LinksRegisterEntry } from '../src/shared/lib/linksRegister';

const SITE_ORIGIN = 'https://example.com';
const ENTRY: LinksRegisterEntry = { name: 'Portfolio', referenceName: 'P', linkOriginal: 'https://example.com/ra/#d=abc' };

function renderCard(props: Partial<Parameters<typeof LinksRegisterEntryCard>[0]> = {}): string {
    const card = createElement(LinksRegisterEntryCard, {
        entry: ENTRY, entryKey: 'P-0', copiedKey: '', siteOrigin: SITE_ORIGIN, onCopy: () => undefined, ...props,
    });
    return renderToStaticMarkup(createElement(ThemeProvider, {
        theme: { ...theme, mode: 'dark' as const },
        children: createElement(I18nProvider, { children: card }),
    }));
}

function buttonLabels(html: string): string[] {
    return Array.from(html.matchAll(/<button\b[^>]*>([^<]*)<\/button>/g), (match) => match[1]);
}

describe('link register entry card', () => {
    test('labels the entry and shows its reference and original link', () => {
        const html = renderCard();

        assert.match(html, /<article[^>]*aria-label="Portfolio"/);
        assert.match(html, /<h3[^>]*>Portfolio<\/h3>/);
        assert.match(html, /<\/strong> P<\/p>/);
        assert.match(html, /<textarea[^>]*readOnly=""[^>]*>https:\/\/example\.com\/ra\/#d=abc<\/textarea>/);
    });

    test('offers four actions inside one row container', () => {
        const html = renderCard();
        const row = /<div class="[^"]*">((?:<button\b[^>]*>[^<]*<\/button>)+)<\/div>/.exec(html)?.[1] ?? '';

        assert.equal(buttonLabels(html).length, 4);
        assert.equal(buttonLabels(row).length, 4);
    });

    test('falls back to the reference name when the entry has no name', () => {
        const html = renderCard({ entry: { ...ENTRY, name: '' } });

        assert.match(html, /<article[^>]*aria-label="P"/);
        assert.match(html, /<h3[^>]*>P<\/h3>/);
    });
});
