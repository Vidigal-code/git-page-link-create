import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSiteShortUrl, encodeShortUrlToken, extractTokenFromUserInput, type ShortUrlCodecOptions } from '../src/shared/lib/shorturl/shorturl';
import { buildShortUrlCandidates, normalizeComparableUrl } from '../src/features/shorturl/model/createCandidates';
import { resolveShortUrlTarget } from '../src/features/shorturl/model/resolveTargetUrl';

test('buildShortUrlCandidates returns sorted and deduplicated links', () => {
    const candidates = buildShortUrlCandidates({
        origin: 'https://example.com',
        inputUrl: 'https://youtube.com/watch?v=abc123',
        instantRenderer: true,
        silentFlagSuffix: '?z=1',
    });

    assert.ok(candidates.length > 0);
    const links = candidates.map((item) => item.link);
    const unique = new Set(links);
    assert.equal(unique.size, links.length);
    for (let i = 1; i < links.length; i += 1) {
        assert.ok(links[i].length >= links[i - 1].length);
    }
});

test('resolveShortUrlTarget decodes AT tokens', () => {
    const input = 'https://example.com/r/#d=h-abc';
    const token = encodeShortUrlToken(input, { mode: 'compact' });
    const decoded = resolveShortUrlTarget(token);
    assert.equal(decoded, input);
});

test('resolveShortUrlTarget decodes compact tokens without gzip', () => {
    const input = 'https://example.com/café?name=João#seção';
    const token = encodeShortUrlToken(input, { mode: 'compact', gzip: false });

    assert.equal(resolveShortUrlTarget(token), input);
});

const codecModes: ShortUrlCodecOptions[] = [
    { mode: 'compact', gzip: true },
    { mode: 'compact', gzip: false },
    { mode: 'digits', gzip: true },
    { mode: 'digits', gzip: false },
];

for (const options of codecModes) {
    test(`shorturl preserves Unicode and query/fragment in ${options.mode}, gzip=${options.gzip}`, () => {
        const input = 'https://example.com/café?name=João#seção';

        assert.equal(resolveShortUrlTarget(encodeShortUrlToken(input, options)), input);
    });

    test(`shorturl rejects executable URLs in ${options.mode}, gzip=${options.gzip}`, () => {
        const token = encodeShortUrlToken('javascript:alert(1)', options);

        assert.throws(() => resolveShortUrlTarget(token), /protocol is not allowed/);
    });
}

test('resolveShortUrlTarget decodes a known raw compact token with an empty dictionary prefix', () => {
    assert.equal(resolveShortUrlTarget('AT3AGh0dHBzOi8vZXhhbXBsZS5jb20'), 'https://example.com');
});

test('existing dictionary entry 17 preserves local development links', () => {
    const target = new URL(resolveShortUrlTarget('AT3ETMwMDAv'));

    assert.equal(target.protocol, 'http:');
    assert.equal(target.hostname, '0.0.0.0');
    assert.equal(target.port, '3000');
    assert.equal(target.pathname, '/');
});

test('resolveShortUrlTarget rejects malformed compact payloads', () => {
    assert.throws(() => resolveShortUrlTarget('AT3%%%'), /bad base64url payload/);
    assert.throws(() => resolveShortUrlTarget('AT3AA'), /not a valid URL/);
});

test('shorturl builders normalize deployment path slashes', () => {
    assert.equal(buildSiteShortUrl('https://example.com///', 'AT3abc', '//app///'), 'https://example.com/app/shorturl/AT3abc');
    assert.equal(buildSiteShortUrl('https://example.com/', 'AT3abc'), 'https://example.com/shorturl/AT3abc');
});

test('shorturl extraction preserves case-sensitive payloads across supported URL forms', () => {
    const token = 'AT3aBc_123-x';
    const inputs = [token, `https://example.com/s/${token}`, `https://example.com/?code=${token}`, `https://example.com/#c=${token}`];

    for (const input of inputs) {
        assert.equal(extractTokenFromUserInput(input), token);
    }
});

test('normalizeComparableUrl keeps render aliases compatible', () => {
    const a = normalizeComparableUrl('https://site.com/render/#data=abc');
    const b = normalizeComparableUrl('/r#d=abc');
    assert.equal(a, b);
});

test('instant rendering adds a direct content link while redirect mode preserves encoded routes', () => {
    const origin = 'https://example.com';
    const inputUrl = `${origin}/ra#d=h-example`;
    const options = { origin, inputUrl, silentFlagSuffix: '?z=0' as const };
    const instant = buildShortUrlCandidates({ ...options, instantRenderer: true });
    const redirects = buildShortUrlCandidates({ ...options, instantRenderer: false });
    const directLink = `${origin}/ra/#d=h-example`;

    assert.ok(instant.some((candidate) => candidate.link === directLink));
    assert.equal(redirects.some((candidate) => candidate.link === directLink), false);
    assert.ok(redirects.every((candidate) => new URL(candidate.link).searchParams.get('z') === '0'));
});
