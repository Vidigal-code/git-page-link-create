import test from 'node:test';
import assert from 'node:assert/strict';
import { readMediaDataUrlBytes, resolveMediaContent } from '../src/features/render/lib/mediaContent';

test('large legacy media URLs become bytes without retaining a large src attribute', () => {
    const content = 'x'.repeat(15_000);
    const result = resolveMediaContent({ dataUrl: `data:audio/mpeg;base64,${btoa(content)}` });

    assert.equal(result.dataUrl, '');
    assert.equal(new TextDecoder().decode(result.bytes ?? new Uint8Array()), content);
});

test('compact media bytes and short legacy URLs retain their original data', () => {
    const bytes = new Uint8Array([0, 255, 128]);
    assert.deepEqual(resolveMediaContent({ dataUrl: '', bytes }), { dataUrl: '', bytes });
    assert.deepEqual(resolveMediaContent({ dataUrl: 'data:image/png;base64,AA==' }), {
        dataUrl: 'data:image/png;base64,AA==', bytes: null,
    });
});

test('media data URLs decode binary bytes and reject malformed base64', () => {
    assert.deepEqual(readMediaDataUrlBytes('data:application/pdf;base64,AP+A'), new Uint8Array([0, 255, 128]));
    assert.equal(readMediaDataUrlBytes(''), null);
    assert.throws(() => readMediaDataUrlBytes('data:application/pdf;base64,!'));
});

test('oversized media URLs without base64 data are returned unchanged', () => {
    const dataUrl = `data:audio/mpeg;${'x'.repeat(20_000)},`;

    assert.deepEqual(resolveMediaContent({ dataUrl }), { dataUrl, bytes: null });
});
