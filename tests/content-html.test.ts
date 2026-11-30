import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown, sanitizeDocumentHtml } from '../src/shared/lib/contentHtml';

test('Markdown removes executable HTML while preserving readable content', () => {
    const html = renderMarkdown('<script>alert(1)</script><p onclick="alert(1)">Hello</p>');

    assert.equal(html.trim(), '<p>Hello</p>');
});

test('document HTML keeps safe inline images and rejects executable image sources', () => {
    const html = sanitizeDocumentHtml('<img src="https://example.com/image.png" alt="Photo"><img src="data:image/png;base64,AA=="><img src="data:text/html;base64,AA=="><img src="data:image/svg+xml;base64,AA==">');

    assert.equal(html, '<img src="https://example.com/image.png" alt="Photo" /><img src="data:image/png;base64,AA==" />');
});

test('Markdown preserves formatting and safe links without executable URLs', () => {
    const html = renderMarkdown('# Heading\n\n**Bold** and [safe](https://example.com).\n\n<a href="java&#x73;cript:alert(1)">unsafe</a><svg onload="alert(1)"><circle /></svg>');

    assert.ok(html.includes('<h1>Heading</h1>'));
    assert.ok(html.includes('<strong>Bold</strong>'));
    assert.ok(html.includes('<a href="https://example.com">safe</a>'));
    assert.ok(html.includes('<a>unsafe</a>'));
    assert.doesNotMatch(html, /javascript:|<svg|onload/i);
});

test('empty document content stays empty', () => {
    assert.equal(renderMarkdown(''), '');
    assert.equal(sanitizeDocumentHtml(''), '');
});

test('image events and alternative source attributes cannot bypass the image policy', () => {
    const html = sanitizeDocumentHtml('<img src="https://example.com/photo.png" onerror="alert(1)" srcset="data:image/svg+xml;base64,AA== 2x"><img src="javascript:alert(1)">');

    assert.equal(html, '<img src="https://example.com/photo.png" /><img />');
});

test('image MIME restrictions also reject whitespace-obfuscated data URLs', () => {
    const html = sanitizeDocumentHtml('<img src=" data:image/svg+xml;base64,AA=="><img src="da\tta:text/html;base64,AA==">');

    assert.equal(html, '');
});
