import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeChatPayload, encodeChatPayload, newId } from '../src/shared/lib/chat-link';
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
