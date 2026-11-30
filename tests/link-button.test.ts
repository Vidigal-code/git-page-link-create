import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import theme from '../public/layouts/templates/matrix-dark.json';
import { LinkButton } from '../src/shared/ui/Button';

test('navigation buttons render a single accessible anchor with their destination', () => {
    const link = createElement(LinkButton, { href: '/create', variant: 'secondary', children: 'Create' });
    const html = renderToStaticMarkup(createElement(ThemeProvider, {
        theme: { ...theme, mode: 'dark' as const }, children: link,
    }));
    assert.equal((html.match(/<a\b/g) ?? []).length, 1);
    assert.match(html, /href="\/create"/);
    assert.match(html, />Create<\/a>$/);
    assert.doesNotMatch(html, /<button\b/);
});
