import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';

type BasePathModule = typeof import('../src/shared/lib/basePath');

describe('base path with a configured deployment prefix', () => {
    let withBasePath: BasePathModule['withBasePath'];
    let trimTrailingSlashes: BasePathModule['trimTrailingSlashes'];

    before(async () => {
        process.env.NEXT_PUBLIC_BASE_PATH = 'git-page-link-create/';
        ({ withBasePath, trimTrailingSlashes } = await import('../src/shared/lib/basePath'));
    });

    test('absolute URLs are returned unchanged', () => {
        assert.equal(withBasePath('https://cdn.example.com/font.css'), 'https://cdn.example.com/font.css');
    });

    test('paths receive a normalized base path exactly once', () => {
        assert.equal(withBasePath('/layouts/a.json'), '/git-page-link-create/layouts/a.json');
        assert.equal(withBasePath('layouts/a.json'), '/git-page-link-create/layouts/a.json');
        assert.equal(withBasePath('/git-page-link-create/layouts/a.json'), '/git-page-link-create/layouts/a.json');
    });

    test('trailing slashes are trimmed without touching inner slashes', () => {
        assert.equal(trimTrailingSlashes('https://example.com/app///'), 'https://example.com/app');
        assert.equal(trimTrailingSlashes('///'), '');
        assert.equal(trimTrailingSlashes(''), '');
    });
});
