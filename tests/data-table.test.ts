import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createTableModel } from '../src/entities/content/lib/table';
import { DataTableContent } from '../src/shared/ui/DataTableContent';

test('tabular records keep their identity when different records are reordered', () => {
    const first = createTableModel([['Name'], ['Ana'], ['Bruno']]);
    const reordered = createTableModel([['Name'], ['Bruno'], ['Ana']]);

    assert.equal(first.rows[0].id, reordered.rows[1].id);
    assert.equal(first.rows[1].id, reordered.rows[0].id);
    assert.notEqual(first.rows[0].id, first.rows[1].id);
});

test('tabular content preserves duplicate headings, empty cells and escaped user text', () => {
    const html = renderToStaticMarkup(createElement('table', null, createElement(DataTableContent, {
        data: [['Name', 'Name'], ['<script>', null], ['Ana', 0]],
    })));

    assert.equal(html, '<table><thead><tr><th scope="col">Name</th><th scope="col">Name</th></tr></thead><tbody><tr><td>&lt;script&gt;</td><td></td></tr><tr><td>Ana</td><td>0</td></tr></tbody></table>');
});

test('identical records remain separate and keep their identities after unrelated insertions', () => {
    const original = createTableModel([['Name'], ['Ana'], ['Ana']]);
    const inserted = createTableModel([['Name'], ['Bruno'], ['Ana'], ['Ana']]);

    assert.notEqual(original.rows[0].id, original.rows[1].id);
    assert.deepEqual(original.rows.map((row) => row.id), inserted.rows.slice(1).map((row) => row.id));
});

test('heading identity follows named columns when their positions change', () => {
    const first = createTableModel([['Name', 'Age']]);
    const reordered = createTableModel([['Age', 'Name']]);

    assert.equal(first.headers[0].id, reordered.headers[1].id);
    assert.equal(first.headers[1].id, reordered.headers[0].id);
});

test('ragged tables retain extra cells, missing values and boolean values', () => {
    const table = createTableModel([['Name'], ['Ana', false, undefined], ['Bruno']]);

    assert.deepEqual(table.headers.map((header) => header.value), ['Name', '', '']);
    assert.notEqual(table.headers[1].id, table.headers[2].id);
    assert.deepEqual(table.rows[0].cells.map((cell) => cell.value), ['Ana', 'false', '']);
    assert.equal(table.rows[1].cells.length, 1);
});

test('empty tables render without inventing rows or headings', () => {
    assert.deepEqual(createTableModel([]), { headers: [], rows: [] });
});
