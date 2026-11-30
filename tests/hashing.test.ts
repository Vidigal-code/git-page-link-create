import test from 'node:test';
import assert from 'node:assert/strict';
import { generateFullHash, generateHash } from '../src/shared/lib/crypto';

test('content hashes match SHA-256 known vectors and preserve the short prefix contract', async () => {
    const digest = await generateFullHash('abc');

    assert.equal(digest, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    assert.equal(await generateHash('abc'), digest.slice(0, 8));
    assert.equal(await generateFullHash(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    assert.notEqual(await generateFullHash('Olá'), await generateFullHash('Ola'));
});

test('hash failures preserve the underlying Web Crypto error', async (context) => {
    const failure = new Error('Digest is unavailable');
    context.mock.method(crypto.subtle, 'digest', async () => { throw failure; });

    await assert.rejects(generateHash('abc'), (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.equal(error.message, 'Failed to generate hash');
        assert.equal(error.cause, failure);
        return true;
    });
});
