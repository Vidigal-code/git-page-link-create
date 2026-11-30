import test from 'node:test';
import assert from 'node:assert/strict';
import { readTextFile } from '../src/features/create/lib/readTextFile';

test('text uploads preserve UTF-16 little endian BOM content', async () => {
    const file = new Blob([new Uint8Array([0xff, 0xfe, 0x4f, 0, 0x6c, 0, 0xe1, 0])]);

    assert.equal(await readTextFile(file), 'Olá');
});

test('text uploads preserve UTF-16 big endian and UTF-8 with or without BOM', async () => {
    assert.equal(await readTextFile(new Blob([new Uint8Array([0xfe, 0xff, 0, 0x4f, 0, 0x6c, 0, 0xe1])])), 'Olá');
    assert.equal(await readTextFile(new Blob(['\ufeffOlá 🌍'])), 'Olá 🌍');
    assert.equal(await readTextFile(new Blob(['Olá 🌍'])), 'Olá 🌍');
    assert.equal(await readTextFile(new Blob([])), '');
});

test('text upload read errors reach the caller', async () => {
    const failure = new Error('File unavailable');
    const file = new Blob([]);
    file.arrayBuffer = async () => { throw failure; };

    await assert.rejects(readTextFile(file), failure);
});

test('text uploads honor a declared charset when there is no Unicode BOM', async () => {
    const file = new Blob([new Uint8Array([0x4f, 0x6c, 0xe1])], { type: 'text/plain;charset=windows-1252' });

    assert.equal(await readTextFile(file), 'Olá');
});

test('Unicode BOM overrides MIME charset and unknown charset falls back to UTF-8', async () => {
    assert.equal(await readTextFile(new Blob(['\ufeffOlá'], { type: 'text/plain;charset=windows-1252' })), 'Olá');
    assert.equal(await readTextFile(new Blob(['Olá'], { type: 'text/plain;charset=unknown' })), 'Olá');
});
