import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeChatPayload, encodeChatPayload, newId, toChatMessageHtml, toChatMessagePlainText } from '../src/shared/lib/chat-link';
import { compress } from '../src/shared/lib/compression';

test('chat decoding discards messages whose text fields contain objects', () => {
    const token = compress(JSON.stringify({ v: 1, messages: [{ id: {}, name: 'Ana', text: 'Hello', sentAtEpochMs: 0 }] }));
    assert.deepEqual(decodeChatPayload(token), { v: 1, messages: [] });
});

test('new chat message IDs use the native UUID format', () => {
    assert.match(newId(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test('chat encoding preserves valid messages, replies and sender timezone', () => {
    const payload = {
        v: 1 as const,
        messages: [{
            id: 'message-2',
            name: 'Ana',
            text: 'Olá! 👋',
            sentAtEpochMs: 1735689600000,
            tzOffsetMinutes: 180,
            replyToId: 'message-1',
        }],
    };

    assert.deepEqual(decodeChatPayload(encodeChatPayload(payload)), payload);
});

test('chat bubbles keep editor formatting and drop unsafe markup', () => {
    assert.equal(
        toChatMessageHtml('<p style="text-align:center"><strong>Hi</strong><script>alert(1)</script></p><ul><li><p>one</p></li></ul>'),
        '<p style="text-align:center"><strong>Hi</strong></p><ul><li><p>one</p></li></ul>',
    );
    assert.equal(toChatMessageHtml('<h2 onclick="boom()">Title</h2>'), '<h2>Title</h2>');
});

test('chat bubbles show plain text messages from older links literally, keeping line breaks', () => {
    assert.equal(toChatMessageHtml('a < b & c\nsecond <b>line</b>'), '<p>a &lt; b &amp; c<br />second &lt;b&gt;line&lt;/b&gt;</p>');
    assert.equal(toChatMessageHtml('<3 you'), '<p>&lt;3 you</p>');
});

test('chat quotes reduce either message format to readable text', () => {
    assert.equal(toChatMessagePlainText('<h2>Title</h2><p>one <strong>two</strong> &amp; three</p>'), 'Title one two & three');
    assert.equal(toChatMessagePlainText('R&amp;D <b>kept</b>'), 'R&amp;D <b>kept</b>');
});
