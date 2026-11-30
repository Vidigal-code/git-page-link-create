import test from 'node:test';
import assert from 'node:assert/strict';
import { base64ToUint8Array, normalizeUrlSafeBase64, uint8ArrayToBase64 } from '../src/shared/lib/base64';
import { compress, compressBytes, decompress, decompressBytes } from '../src/shared/lib/compression';

test('base64 preserves every byte across multiple encoding chunks', () => {
    const bytes = Uint8Array.from({ length: 100_000 }, (_, index) => index % 256);

    assert.deepEqual(base64ToUint8Array(uint8ArrayToBase64(bytes)), bytes);
});

test('URL-safe base64 restores alphabet and padding', () => {
    assert.equal(normalizeUrlSafeBase64('-_8'), '+/8=');
    assert.equal(normalizeUrlSafeBase64(''), '');
});

test('compression preserves binary and multilingual content', () => {
    const bytes = Uint8Array.from({ length: 256 }, (_, index) => index);
    const text = 'Olá! 日本語 🌎';

    assert.deepEqual(decompressBytes(compressBytes(bytes)), bytes);
    assert.equal(decompress(compress(text)), text);
    assert.equal(decompress(compress('')), '');
});

test('decompression reports invalid input with the underlying cause', () => {
    assert.throws(() => decompress('%%%'), (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.equal(error.message, 'Failed to decompress content');
        assert.ok(error.cause);
        return true;
    });
});
