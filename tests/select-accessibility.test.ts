import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import { Select } from '../src/shared/ui/Select';
import theme from '../public/layouts/templates/matrix-dark.json';

function renderSelects(): string {
    const options = [{ value: 'audio', label: 'Audio' }];
    const fields = createElement('form', null,
        createElement(Select, { label: 'Content type', options }),
        createElement(Select, { label: 'Other content type', options }),
        createElement(Select, { id: 'explicit-select', label: 'Named content type', options }));
    return renderToString(createElement(ThemeProvider, {
        theme: { ...theme, mode: 'dark' as const }, children: fields,
    }));
}

test('select labels reference unique hydration-stable IDs and preserve explicit IDs', () => {
    const html = renderSelects();
    assert.equal(html, renderSelects());
    const labels = [...html.matchAll(/for="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(labels).size, 3);
    assert.ok(labels.includes('explicit-select'));
    for (const id of labels) assert.ok(html.includes(`id="${id}"`));
});
