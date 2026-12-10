import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildLinksRegisterReferencePath, buildLinksRegisterReferenceUrl, fetchLinksRegister, findLinksByReference } from '../src/shared/lib/linksRegister';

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
    const guide = { referenceName: ' Guide ', linkOriginal: 'https://example.com/guide' };
    const entries = [guide, { referenceName: 'Guides', linkOriginal: 'https://example.com/guides' }];

    assert.deepEqual(findLinksByReference(entries, ' GUIDE '), [guide]);
    assert.deepEqual(findLinksByReference(entries, ''), []);
    assert.deepEqual(findLinksByReference(entries, 'unknown'), []);
});

const GUIDE = { referenceName: 'G', name: 'Guide', linkOriginal: 'https://example.com/guide' };

async function loadRegister(body: unknown): Promise<Awaited<ReturnType<typeof fetchLinksRegister>>> {
    const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json(body));
    try {
        return await fetchLinksRegister();
    } finally {
        fetchMock.mock.restore();
    }
}

test('the register accepts a list, a single entry or a named group of entries', async () => {
    assert.deepEqual(await loadRegister([GUIDE, { referenceName: 'incomplete' }, null]), { entries: [GUIDE] });
    assert.deepEqual(await loadRegister(GUIDE), { title: 'Guide', entries: [GUIDE] });
    assert.deepEqual(await loadRegister({ name: 'Docs', items: [GUIDE, 'invalid'] }), { title: 'Docs', entries: [GUIDE] });
});

test('the register ignores content without usable entries', async () => {
    assert.deepEqual(await loadRegister({ name: 7 }), { title: undefined, entries: [] });
    assert.deepEqual(await loadRegister(null), { title: undefined, entries: [] });
});

test('the register reports a failed download with its status', async () => {
    const fetchMock = mock.method(globalThis, 'fetch', async () => new Response('missing', { status: 404 }));
    try {
        await assert.rejects(fetchLinksRegister(), /404/);
    } finally {
        fetchMock.mock.restore();
    }
});

test('the published register only holds entries the application can resolve', async () => {
    const published = JSON.parse(await readFile('public/links/LinksRegister.json', 'utf8')) as unknown[];
    const { entries } = await loadRegister(published);

    assert.ok(published.length > 0);
    assert.equal(entries.length, published.length);
});
