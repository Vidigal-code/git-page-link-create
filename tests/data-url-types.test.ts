import test from 'node:test';
import assert from 'node:assert/strict';
import { getExtensionFromMimeType } from '../src/features/create/lib/dataUrl';

test('MIME lookup normalizes supported types and rejects inherited property names', () => {
    assert.equal(getExtensionFromMimeType(' IMAGE/JPEG '), '.jpg');
    assert.equal(getExtensionFromMimeType('application/pdf'), '.pdf');
    assert.equal(getExtensionFromMimeType('application/unknown'), '');
    assert.equal(getExtensionFromMimeType('__proto__'), '');
    assert.equal(getExtensionFromMimeType('constructor'), '');
});
