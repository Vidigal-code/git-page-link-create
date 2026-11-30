import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRecoveryHash, parseRecoveryInput } from '../src/shared/lib/recovery';
import { compress, compressBytes } from '../src/shared/lib/compression';
import { encodeImageDataUrl } from '../src/shared/lib/image';

test('recovery parses legacy aliases from hash and query transport', () => {
    for (const marker of ['#d=', '#data=', '?d=', '?data=']) {
        assert.deepEqual(parseRecoveryHash(`https://example.com/r/${marker}h-payload&extra=1`), {
            type: 'html', data: 'payload', isCompressed: true,
        });
    }
    assert.deepEqual(parseRecoveryHash('md-'), { type: 'md', data: '', isCompressed: true });
    assert.equal(parseRecoveryHash('unknown-payload'), null);
    assert.equal(parseRecoveryHash('%malformed'), null);
});

test('recovery preserves binary bytes and MIME from encoded data URLs', () => {
    const source = 'data:image/png;base64,AAECAw==';
    const expected = { type: 'image', data: new Uint8Array([0, 1, 2, 3]), isCompressed: false, mimeType: 'image/png' };
    assert.deepEqual(parseRecoveryHash(source), expected);
    assert.deepEqual(parseRecoveryHash(encodeURIComponent(source)), expected);
    assert.equal(parseRecoveryHash('data:image/png;base64,%%%'), null);
});

test('recovery identifies raw compressed text formats', () => {
    for (const [text, type, mimeType] of [
        ['<html>Hello</html>', 'html', 'text/html'],
        ['# Heading', 'md', 'text/markdown'],
        ['[Link](https://example.com)', 'md', 'text/markdown'],
        ['name,value\na,1', 'csv', 'text/csv'],
        ['Olá 🌍', 'txt', 'text/plain'],
    ]) {
        assert.deepEqual(parseRecoveryInput(compress(text)), { type, data: text, isCompressed: false, mimeType });
    }
});

test('recovery honors an assumed type and detects compact media routes', () => {
    const compressed = compress('Olá');
    assert.deepEqual(parseRecoveryInput(compressed, { assumedType: 'm' }), { type: 'md', data: compressed, isCompressed: true });
    const compact = encodeImageDataUrl('data:image/png;base64,AAECAw==');
    assert.deepEqual(parseRecoveryInput(`https://example.com/render/image#d=${compact}`), {
        type: 'image', data: new Uint8Array([0, 1, 2, 3]), mimeType: 'image/png', isCompressed: false,
    });
    assert.equal(parseRecoveryInput('H4sIbadinvalidtoken'), null);
    assert.equal(parseRecoveryInput('not a payload'), null);
});

test('raw compressed binary media recovers bytes instead of decoding it as text', () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0xff, 0x00]);
    assert.deepEqual(parseRecoveryInput(compressBytes(bytes)), {
        type: 'image', data: bytes, isCompressed: false, mimeType: 'image/png',
    });
});

test('raw text mentioning file formats is not mistaken for binary content', () => {
    for (const text of ['GIF pictures', 'RIFF tutorial', 'PK inventory', '%PDF guide']) {
        assert.deepEqual(parseRecoveryInput(compress(text)), {
            type: 'txt', data: text, isCompressed: false, mimeType: 'text/plain',
        });
    }
});
