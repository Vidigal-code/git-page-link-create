import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRecoveryHash, parseRecoveryInput } from '../src/shared/lib/recovery';
import { compress, compressBytes } from '../src/shared/lib/compression';
import { encodeImageDataUrl } from '../src/shared/lib/image';
import { encodePdfDataUrl } from '../src/shared/lib/pdf';
import { encodeVideoDataUrl } from '../src/shared/lib/video';
import { encodeAudioDataUrl } from '../src/shared/lib/audio';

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

test('query transport stops at a trailing fragment', () => {
    assert.deepEqual(parseRecoveryHash('https://example.com/r/?d=h-payload#top'), {
        type: 'html', data: 'payload', isCompressed: true,
    });
});

test('recovery infers the media type from render routes and decodes compact payloads', () => {
    const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
    const pdf = encodePdfDataUrl('data:application/pdf;base64,JVBERi0=');
    assert.deepEqual(parseRecoveryInput(`https://example.com/render/pdf?d=${pdf}`), {
        type: 'pdf', data: pdfBytes, mimeType: 'application/pdf', isCompressed: false,
    });

    const mediaBytes = new Uint8Array([0, 1, 2, 3]);
    const video = encodeVideoDataUrl('data:video/webm;base64,AAECAw==');
    assert.deepEqual(parseRecoveryInput(`https://example.com/render/video#data=${video}`), {
        type: 'video', data: mediaBytes, mimeType: 'video/webm', isCompressed: false,
    });

    const audio = encodeAudioDataUrl('data:audio/wav;base64,AAECAw==');
    assert.deepEqual(parseRecoveryInput(`https://example.com/render/audio#d=${audio}`), {
        type: 'audio', data: mediaBytes, mimeType: 'audio/wav', isCompressed: false,
    });
});

test('media render routes reject payloads that are not compact tokens', () => {
    assert.equal(parseRecoveryInput('https://example.com/render/image#d=not.a.token'), null);
    assert.equal(parseRecoveryInput('https://example.com/render/image#d=b-%%%'), null);
    assert.equal(parseRecoveryInput('https://example.com/render/pdf#d=short'), null);
});

test('data URLs without base64 are rejected and unmapped MIME types fall back by family', () => {
    assert.equal(parseRecoveryHash('data:text/plain,hello'), null);
    assert.deepEqual(parseRecoveryHash('data:image/webp;base64,AAECAw=='), {
        type: 'image', data: new Uint8Array([0, 1, 2, 3]), isCompressed: false, mimeType: 'image/webp',
    });
    assert.deepEqual(parseRecoveryHash('data:application/octet-stream;base64,AAECAw=='), {
        type: 'txt', data: new Uint8Array([0, 1, 2, 3]), isCompressed: false, mimeType: 'application/octet-stream',
    });
});

test('incomplete markdown links are recovered as plain text', () => {
    for (const text of ['[link](https://example', '[note] see (docs)', '[](https://example.com)']) {
        assert.deepEqual(parseRecoveryInput(compress(text)), {
            type: 'txt', data: text, isCompressed: false, mimeType: 'text/plain',
        });
    }
});
