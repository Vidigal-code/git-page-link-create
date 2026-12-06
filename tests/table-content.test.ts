import test from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import { readTableContent } from '../src/features/render/lib/tableContent';

test('CSV table parsing preserves quoted separators and repeated rows', () => {
    const data = readTableContent('Name,Value\n"Alpha, Beta",1\n"Alpha, Beta",1', 'csv');

    assert.deepEqual(data, [['Name', 'Value'], ['Alpha, Beta', '1'], ['Alpha, Beta', '1']]);
});

test('workbook rendering selects the first sheet and preserves typed values', () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['Name', 'Enabled', 'Count'], ['Sample', true, 5]]), 'First');
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['Unused']]), 'Second');
    const bytes: Uint8Array = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    assert.deepEqual(readTableContent(bytes, 'xlsx'), [['Name', 'Enabled', 'Count'], ['Sample', true, 5]]);
});

test('CSV bytes are decoded as UTF-8 before parsing', () => {
    const bytes = new TextEncoder().encode('Nome,Valor\nOlá,1');

    assert.deepEqual(readTableContent(bytes, 'csv'), [['Nome', 'Valor'], ['Olá', '1']]);
});

test('legacy XLS links read the same workbook bytes', () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['Name', 'Count'], ['Sample', 5]]), 'Only');
    const bytes: Uint8Array = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    assert.deepEqual(readTableContent(bytes, 'xls'), [['Name', 'Count'], ['Sample', 5]]);
});
