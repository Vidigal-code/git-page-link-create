import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import { Input, TextArea } from '../src/shared/ui/Input';
import theme from '../public/layouts/templates/matrix-dark.json';

function renderInputs(): string {
    const fields = createElement('form', null,
        createElement(Input, { label: 'Name' }),
        createElement(TextArea, { label: 'Message' }));
    return renderToString(createElement(ThemeProvider, {
        theme: { ...theme, mode: 'dark' as const },
        children: fields,
    }));
}

test('input labels use deterministic distinct IDs across server renders', () => {
    const html = renderInputs();
    assert.equal(html, renderInputs());
    const labels = [...html.matchAll(/for="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(labels).size, 2);
    for (const id of labels) assert.ok(html.includes(`id="${id}"`));
});
