import test from 'node:test';
import assert from 'node:assert/strict';
import { compress } from '../src/shared/lib/compression';
import { readRecoveredContent, resolveEditableText } from '../src/features/create/lib/recoveredContent';

test('recovered content preserves compressed text and its MIME type', () => {
    assert.deepEqual(readRecoveredContent(`txt-${compress('Olá 🌍')}`), {
        type: 'txt', data: 'Olá 🌍', mimeType: 'text/plain',
    });
});

test('HTML recovery unwraps embedded media without changing its bytes', () => {
    const wrapper = '<html><body><img src="data:image/png;base64,AAECAw=="></body></html>';

    assert.deepEqual(readRecoveredContent(`html-${compress(wrapper)}`), {
        type: 'image', data: new Uint8Array([0, 1, 2, 3]), mimeType: 'image/png',
    });
});

test('recovery rejects unknown formats and retains legacy plain text', () => {
    assert.equal(readRecoveredContent('unknown-payload'), null);
    assert.equal(readRecoveredContent(''), null);
    assert.deepEqual(readRecoveredContent('txt-plain'), { type: 'txt', data: 'plain', mimeType: 'text/plain' });
});

test('editable content decodes known payloads without replacing normal input', () => {
    assert.equal(resolveEditableText(compress('Olá'), 'txt'), 'Olá');
    assert.equal(resolveEditableText('data:text/plain;base64,T2zDoQ==', 'txt'), 'Olá');
    assert.equal(resolveEditableText('ordinary text', 'txt'), 'ordinary text');
    assert.equal(resolveEditableText(compress('not HTML'), 'html'), compress('not HTML'));
    assert.equal(resolveEditableText(`html-${compress('<html>Olá</html>')}`, 'html'), '<html>Olá</html>');
    assert.equal(resolveEditableText('txt-plain', 'pdf'), 'txt-plain');
});
