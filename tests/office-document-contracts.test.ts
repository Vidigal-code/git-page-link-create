import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import { readPptxPresentation, renderOfficeDocument } from '../src/features/render-office/lib/officeDocument';

test('presentation archives preserve numeric slide order, notes and decoded text', async () => {
    const archive = new JSZip();
    archive.file('ppt/slides/slide10.xml', '<a:p><a:t>Last &amp; final</a:t></a:p>');
    archive.file('ppt/slides/slide2.xml', '<a:p><a:t>  First   &lt;item&gt;  </a:t><w:t>&quot;Olá&quot; &apos;世界&apos;</w:t></a:p>');
    archive.file('ppt/notesSlides/notesSlide2.xml', '<a:p><a:t>Speaker notes</a:t></a:p>');
    archive.file('ppt/slides/slideMaster1.xml', '<a:t>Not a slide</a:t>');
    const bytes = await archive.generateAsync({ type: 'uint8array' });
    const padded = new Uint8Array(bytes.length + 8);
    padded.set(bytes, 4);

    const slides = await readPptxPresentation(padded.subarray(4, padded.length - 4));

    assert.deepEqual(slides, [
        { name: 'Slide 1', texts: ['First <item>', '"Olá" \'世界\''], notes: ['Speaker notes'] },
        { name: 'Slide 2', texts: ['Last & final'], notes: [] },
    ]);
});

test('presentation fallback extracts paragraphs when text tags are absent', async () => {
    const archive = new JSZip();
    archive.file('ppt/slides/slide1.xml', '<a:p><label>Plain &amp; readable</label></a:p><a:p>Second paragraph</a:p>');
    const bytes = await archive.generateAsync({ type: 'uint8array' });

    const view = await renderOfficeDocument(bytes, 'pptx');

    assert.deepEqual(view, {
        kind: 'presentation',
        slides: [{ name: 'Slide 1', texts: ['Plain & readable', 'Second paragraph'], notes: [] }],
    });
});

test('presentation fallback preserves incomplete angle brackets and empty tags as text', async () => {
    const archive = new JSZip();
    archive.file('ppt/slides/slide1.xml', 'Before <> after <unfinished');

    const slides = await readPptxPresentation(await archive.generateAsync({ type: 'uint8array' }));

    assert.deepEqual(slides[0].texts, ['Before <> after <unfinished']);
});

test('office dispatcher preserves CSV cells and reports unsupported formats', async () => {
    const text = 'Name,Value\n"<script>","A&B"\n"Empty",';
    const bytes = new TextEncoder().encode(text);
    const view = await renderOfficeDocument(bytes, 'csv');

    assert.equal(view.kind, 'spreadsheet');
    if (view.kind !== 'spreadsheet') assert.fail('Expected spreadsheet');
    assert.deepEqual(view.sheets[0].rows, [['Name', 'Value'], ['<script>', 'A&B'], ['Empty', '']]);
    assert.deepEqual(await renderOfficeDocument(bytes, 'unknown'), { kind: 'unsupported', reason: 'unsupported_office_type' });
});

test('spreadsheet rendering preserves formatted values, booleans and empty cells', async () => {
    const sheet = XLSX.utils.aoa_to_sheet([['Amount', 'Active', 'Notes'], [1234.5, true, null]]);
    sheet.A2.z = '#,##0.00';
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'Values');
    const bytes: Uint8Array = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    const view = await renderOfficeDocument(bytes, 'xlsx');

    assert.deepEqual(view, {
        kind: 'spreadsheet',
        sheets: [{ name: 'Values', rows: [['Amount', 'Active', 'Notes'], ['1,234.50', 'TRUE', '']] }],
    });
});

test('legacy document text uses Windows-1252 only when UTF-8 decoding fails', async () => {
    assert.deepEqual(await renderOfficeDocument(new Uint8Array([0x43, 0x61, 0x66, 0xe9]), 'txt'), { kind: 'text', text: 'Café' });
    assert.deepEqual(await renderOfficeDocument(new TextEncoder().encode('Olá 世界'), 'txt'), { kind: 'text', text: 'Olá 世界' });
    assert.deepEqual(await renderOfficeDocument(new TextEncoder().encode('Legacy content'), 'doc'), { kind: 'text', text: 'Legacy content' });
});

test('legacy Office files without printable text explain their limitation', async () => {
    const bytes = new Uint8Array([0, 1, 2, 3]);
    assert.deepEqual(await renderOfficeDocument(bytes, 'doc'), { kind: 'unsupported', reason: 'document_without_extractable_text' });
    assert.deepEqual(await renderOfficeDocument(bytes, 'ppt'), { kind: 'unsupported', reason: 'presentation_without_extractable_text' });
});

test('invalid presentation archives propagate parsing failures', async () => {
    await assert.rejects(readPptxPresentation(new Uint8Array([0, 1, 2, 3])), /zip|central directory/i);
});
