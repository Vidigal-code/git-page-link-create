import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, ThemeProvider } from 'styled-components';
import { Input, TextArea } from '../src/shared/ui/Input';
import { ReadOnlyTextarea } from '../src/shared/ui/ReadOnlyTextarea';
import { Select } from '../src/shared/ui/Select';
import { GlobalStyle } from '../src/shared/styles/GlobalStyle';
import type { Theme } from '../src/shared/styles/theme';
import darkTheme from '../public/layouts/templates/matrix-dark.json';
import lightTheme from '../public/layouts/templates/github-light.json';

const THEMES = [darkTheme, lightTheme] as Theme[];

function renderWithStyles(theme: Theme, element: ReactElement): { html: string; css: string } {
    const sheet = new ServerStyleSheet();
    try {
        const html = renderToString(sheet.collectStyles(createElement(ThemeProvider, { theme, children: element })));
        return { html, css: sheet.getStyleTags() };
    } finally {
        sheet.seal();
    }
}

for (const theme of THEMES) {
    test(`${theme.id} drives inputs, text areas and native pickers`, () => {
        const { html, css } = renderWithStyles(theme, createElement('form', null,
            createElement(Input, { label: 'Start', type: 'date' }),
            createElement(Input, { label: 'Captions', type: 'file' }),
            createElement(TextArea, { label: 'Message' }),
            createElement(ReadOnlyTextarea, { readOnly: true, value: 'link' })));

        assert.match(html, /<input[^>]+type="date"/);
        assert.ok(css.includes(`border:${theme.components.select.border}`));
        assert.ok(css.includes(`border-radius:${theme.components.select.borderRadius}`));
        assert.ok(css.includes(`border-color:${theme.components.select.focusBorderColor}`));
        assert.ok(css.includes(`color-scheme:${theme.mode}`));
        assert.ok(css.includes(`accent-color:${theme.colors.primary}`));
        assert.ok(css.includes('::file-selector-button'));
        assert.ok(css.includes('max-width:100%'));
    });

    test(`${theme.id} sets the native control color scheme for the whole document`, () => {
        const { css } = renderWithStyles(theme, createElement(GlobalStyle));

        assert.match(css, new RegExp(String.raw`:root\{color-scheme:${theme.mode};accent-color:${theme.colors.primary};\}`));
    });
}

test('compact selects keep the modal contract and show the current option in its own typeface', () => {
    const options = [{ value: '', label: 'Default' }, { value: 'serif', label: 'Serif', fontFamily: 'Georgia, serif' }];
    const { html, css } = renderWithStyles(THEMES[0], createElement(Select, {
        compact: true, 'aria-label': 'Font', options, value: 'serif', onChange: () => undefined,
    }));

    assert.match(html, /<button[^>]+role="combobox"[^>]+aria-label="Font"[^>]+aria-haspopup="dialog"[^>]+aria-expanded="false"/);
    assert.match(html, /<span style="font-family:Georgia, serif"[^>]*>Serif<\/span>/);
    assert.ok(css.includes('height:34px'));
    assert.ok(css.includes('max-width:170px'));
});

for (const theme of THEMES) {
    test(`${theme.id} styles the select trigger from its own tokens`, () => {
        const { css } = renderWithStyles(theme, createElement(Select, {
            label: 'Type', options: [{ value: 'a', label: 'A' }], value: 'a', onChange: () => undefined,
        }));

        assert.ok(css.includes(`background-color:${theme.components.select.backgroundColor}`));
        assert.ok(css.includes(`border:${theme.components.select.border}`));
        assert.ok(css.includes(`color:${theme.components.select.iconColor}`));
        assert.ok(css.includes(`text-align:${theme.components.select.textAlign}`));
    });
}
