import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, ThemeProvider } from 'styled-components';
import { ThemeModeToggle } from '../src/shared/ui/ThemeModeToggle';
import { COMPACT_CONTROL_HEIGHT, COMPACT_VIEWPORT_QUERY } from '../src/shared/styles/formControl';
import type { Theme } from '../src/shared/styles/theme';
import githubDark from '../public/layouts/templates/github-dark.json';

function renderToggle(theme: Theme, currentMode: 'light' | 'dark'): { html: string; css: string } {
    const sheet = new ServerStyleSheet();
    try {
        const toggle = createElement(ThemeModeToggle, { currentMode, onToggle: () => undefined });
        const html = renderToString(sheet.collectStyles(createElement(ThemeProvider, { theme, children: toggle })));
        return { html, css: sheet.getStyleTags() };
    } finally {
        sheet.seal();
    }
}

const theme = githubDark as Theme;

test('the mode toggle fills its row with the shared control height on compact viewports', () => {
    const { css } = renderToggle(theme, 'dark');
    const compactRules = css.replaceAll(' ', '').split(`@media${COMPACT_VIEWPORT_QUERY.replaceAll(' ', '')}`)[1] ?? '';

    assert.match(compactRules, new RegExp(`width:100%;height:${COMPACT_CONTROL_HEIGHT}`));
    assert.ok(css.includes(`width:${theme.components.headerControls?.modeToggle.width}`));
});

test('the mode toggle announces the mode it switches to', () => {
    assert.match(renderToggle(theme, 'dark').html, /aria-label="Switch to light mode"/);
    assert.match(renderToggle(theme, 'light').html, /aria-label="Switch to dark mode"/);
});
