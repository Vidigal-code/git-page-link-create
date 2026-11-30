import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as XLSX from 'xlsx';
import { ThemeProvider } from 'styled-components';
import theme from '../public/layouts/templates/matrix-dark.json';
import { ContentPreview } from '../src/features/create/ui/ContentPreview';

function renderPreview(props: Partial<ComponentProps<typeof ContentPreview>>): string {
    const preview = createElement(ContentPreview, {
        content: '',
        type: 'txt',
        convertedHtml: null,
        converting: false,
        ...props,
    });
    return renderToStaticMarkup(createElement(ThemeProvider, {
        theme: { ...theme, mode: 'dark' as const }, children: preview,
    }));
}

test('empty previews render no invented content', () => {
    assert.equal(renderPreview({ content: '' }), '');
    assert.equal(renderPreview({ content: new Uint8Array() }), '');
});

test('text previews preserve Unicode and render HTML as readable text', () => {
    const html = renderPreview({ content: new TextEncoder().encode('<script>alert("Olá")</script>') });

    assert.match(html, /<pre/);
    assert.match(html, /&lt;script&gt;alert\(&quot;Olá&quot;\)&lt;\/script&gt;/);
    assert.doesNotMatch(html, /<script/);
});

test('Markdown previews preserve formatting while removing executable markup', () => {
    const html = renderPreview({ type: 'md', content: '**Readable**<script>alert(1)</script>' });

    assert.match(html, /<strong>Readable<\/strong>/);
    assert.doesNotMatch(html, /<script|alert\(1\)/);
});

test('HTML previews isolate interactive documents from the application origin', () => {
    const html = renderPreview({ type: 'html', content: '<h1>Hello</h1><script>window.example = true</script>' });
    const sandbox = /sandbox="([^"]*)"/.exec(html)?.[1].split(' ');

    assert.match(html, /<iframe/);
    assert.match(html, /title="Live Preview"/);
    assert.match(html, /srcDoc="[^"]*&lt;h1&gt;Hello&lt;\/h1&gt;/);
    assert.ok(sandbox?.includes('allow-scripts'));
    assert.equal(sandbox?.includes('allow-same-origin'), false);
});

test('CSV previews display duplicate headings and escape user supplied cells', () => {
    const content = 'Name,Name\nAna,<img onerror=alert(1)>';
    for (const input of [content, new TextEncoder().encode(content)]) {
        const html = renderPreview({ type: 'csv', content: input });
        assert.equal((html.match(/scope="col"/g) ?? []).length, 2);
        assert.match(html, /<td>Ana<\/td>/);
        assert.match(html, /&lt;img onerror=alert\(1\)&gt;/);
        assert.doesNotMatch(html, /<img/);
    }
});

test('spreadsheet previews read the first worksheet from uploaded bytes', () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['Product', 'Quantity'], ['Coffee', 3]]), 'Inventory');
    const content = new Uint8Array(XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }));
    const html = renderPreview({ type: 'xlsx', content });

    assert.match(html, /<th[^>]*>Product<\/th>/);
    assert.match(html, /<td>Coffee<\/td>/);
    assert.match(html, /<td>3<\/td>/);
    assert.equal(renderPreview({ type: 'xls', content: 'unparsed text' }), '<p>No data</p>');
});

test('corrupt spreadsheet previews report a parse error', () => {
    const corruptZip = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0xff]);

    assert.equal(renderPreview({ type: 'xlsx', content: corruptZip }), '<p>Error parsing data</p>');
});

test('document previews distinguish conversion, missing output and converted content', () => {
    assert.match(renderPreview({ type: 'docx', content: 'file', converting: true }), /Converting document/);
    assert.match(renderPreview({ type: 'docx', content: 'file' }), /Binary file loaded \(DOCX\)/);
    assert.match(renderPreview({ type: 'docx', content: 'file', convertedHtml: '<h2>Converted document</h2>' }), /<h2>Converted document<\/h2>/);
});

test('binary previews defer browser object URLs until hydration', () => {
    for (const type of ['image', 'pdf', 'audio', 'video'] as const) {
        assert.equal(renderPreview({ type, content: new Uint8Array([1, 2]) }), '');
    }
    assert.match(renderPreview({ type: 'pdf', content: 'opaque payload' }), /Binary file loaded \(PDF\)/);
});
