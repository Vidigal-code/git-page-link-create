import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLinksRegisterReferencePath, buildLinksRegisterReferenceUrl, findLinksByReference } from '../src/shared/lib/linksRegister';

test('reference links escape reserved routes and preserve user supplied names', () => {
    assert.equal(buildLinksRegisterReferencePath(' v '), '/s/@v/');
    assert.equal(buildLinksRegisterReferencePath('AT3payload', '1'), '/s/@AT3payload/?z=1');
    assert.equal(buildLinksRegisterReferencePath('h-content'), '/s/@h-content/');
    assert.equal(buildLinksRegisterReferencePath('Guia / início'), '/s/Guia%20%2F%20in%C3%ADcio/');
});

test('reference URL building normalizes trailing origin separators', () => {
    assert.equal(buildLinksRegisterReferenceUrl('https://example.com///', 'guide', '0'), 'https://example.com/s/guide/?z=0');
    assert.equal(buildLinksRegisterReferenceUrl('', 'guide'), '/s/guide/');
});

test('reference searches ignore surrounding whitespace and case without partial matches', () => {
    const guide = { ReferenceName: ' Guide ', LinkOriginal: 'https://example.com/guide' };
    const entries = [guide, { ReferenceName: 'Guides', LinkOriginal: 'https://example.com/guides' }];

    assert.deepEqual(findLinksByReference(entries, ' GUIDE '), [guide]);
    assert.deepEqual(findLinksByReference(entries, ''), []);
    assert.deepEqual(findLinksByReference(entries, 'unknown'), []);
});
