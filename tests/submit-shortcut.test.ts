import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { isSubmitShortcut, type SubmitContext, type SubmitKeyEvent } from '../src/shared/ui/RichTextEditor/submitShortcut';

const HARDWARE_KEYBOARD: SubmitContext = { insideList: false, touchKeyboard: false };

function keyEvent(overrides: Partial<SubmitKeyEvent> = {}): SubmitKeyEvent {
    return { key: 'Enter', shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, isComposing: false, ...overrides };
}

describe('editor submit shortcut', () => {
    test('a plain Enter submits', () => {
        assert.equal(isSubmitShortcut(keyEvent(), HARDWARE_KEYBOARD), true);
    });

    test('other keys never submit', () => {
        for (const key of ['a', ' ', 'Tab', 'Escape', 'NumpadEnter']) {
            assert.equal(isSubmitShortcut(keyEvent({ key }), HARDWARE_KEYBOARD), false, key);
        }
    });

    test('Enter with a modifier keeps its editing meaning', () => {
        for (const modifier of ['shiftKey', 'ctrlKey', 'altKey', 'metaKey'] as const) {
            assert.equal(isSubmitShortcut(keyEvent({ [modifier]: true }), HARDWARE_KEYBOARD), false, modifier);
        }
    });

    test('Enter that confirms a text composition does not submit', () => {
        assert.equal(isSubmitShortcut(keyEvent({ isComposing: true }), HARDWARE_KEYBOARD), false);
    });

    test('Enter inside a list continues the list', () => {
        assert.equal(isSubmitShortcut(keyEvent(), { insideList: true, touchKeyboard: false }), false);
    });

    test('Enter on a touch keyboard breaks the line', () => {
        assert.equal(isSubmitShortcut(keyEvent(), { insideList: false, touchKeyboard: true }), false);
    });
});
