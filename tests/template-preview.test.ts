import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import theme from '../public/layouts/templates/matrix-dark.json';
import { TemplateLivePreview } from '../src/shared/ui/templateslinks/TemplateLivePreview';

test('template previews execute in an isolated sandbox without application origin access', () => {
    const preview = createElement(TemplateLivePreview, {
        title: 'Preview',
        html: '<h1>Example</h1>',
    });
    const previewTheme = { ...theme, mode: 'dark' as const };
    const html = renderToStaticMarkup(createElement(ThemeProvider, { theme: previewTheme, children: preview }));
    const sandbox = /<iframe\b[^>]*\bsandbox="([^"]*)"/.exec(html)?.[1];

    assert.notEqual(sandbox, undefined);
    assert.ok(sandbox?.split(' ').includes('allow-scripts'));
    assert.equal(sandbox?.split(' ').includes('allow-same-origin'), false);
});
