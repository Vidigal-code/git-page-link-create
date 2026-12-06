import test from 'node:test';
import assert from 'node:assert/strict';
import { getContentHashPayload } from '../src/features/render/model/useContentHash';

test('content hash payload accepts both fragment markers and ignores other fragments', () => {
    assert.equal(getContentHashPayload('#data=h-payload'), 'h-payload');
    assert.equal(getContentHashPayload('#d=h-payload'), 'h-payload');
    assert.equal(getContentHashPayload('#top'), '');
    assert.equal(getContentHashPayload(''), '');
});
