import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import type { Editor } from '@tiptap/core';
import { createHeadlessEditor } from './helpers/headlessEditor';
import { createToolbarActions, readToolbarState } from '../src/shared/ui/RichTextEditor/toolbarModel';
import { sanitizeRichTextHtml } from '../src/shared/lib/richText/sanitize';
import { RICH_TEXT_FONTS } from '../src/shared/lib/richText/fonts';

const editors: Editor[] = [];

/** Selects the first run of text, like a person dragging over the words they typed. */
function selectText(editor: Editor): void {
    let range: { from: number; to: number } | null = null;
    editor.state.doc.descendants((node, position) => {
        if (range || !node.isText) return true;
        range = { from: position, to: position + node.nodeSize };
        return false;
    });
    assert.ok(range, 'document must contain text');
    editor.commands.setTextSelection(range);
}

function openEditor(content: string): { editor: Editor; actions: ReturnType<typeof createToolbarActions> } {
    const editor = createHeadlessEditor(content);
    editors.push(editor);
    selectText(editor);
    return { editor, actions: createToolbarActions(editor) };
}

after(() => {
    for (const editor of editors) editor.destroy();
});

test('toolbar actions apply every inline style and the toolbar state reflects them', () => {
    const { editor, actions } = openEditor('<p>Hello world</p>');
    const georgia = RICH_TEXT_FONTS[4];

    actions.toggleBold();
    actions.toggleItalic();
    actions.toggleUnderline();
    actions.toggleStrike();
    actions.setFontFamily(georgia.cssFontFamily);
    actions.setFontSize('20px');
    actions.setColor('#ff0000');
    actions.setHighlight('#ffff00');
    actions.setTextAlign('center');

    const html = editor.getHTML();
    for (const fragment of ['<strong>', '<em>', '<u>', '<s>', 'font-family: Georgia', 'font-size: 20px', 'color: rgb(255, 0, 0)', '<mark', 'text-align: center']) {
        assert.ok(html.includes(fragment), fragment);
    }
    assert.deepEqual(readToolbarState(editor), {
        blockType: 'paragraph', bold: true, italic: true, underline: true, strike: true,
        fontFamily: georgia.cssFontFamily, fontSize: '20px', color: '#ff0000', highlight: '#ffff00',
        textAlign: 'center', bulletList: false, orderedList: false, canUndo: true, canRedo: false,
    });
    const sanitized = sanitizeRichTextHtml(html);
    for (const fragment of ['<strong>', '<em>', '<u>', '<s>', 'font-family:Georgia', 'font-size:20px', 'color:rgb(255, 0, 0)', '<mark style="background-color:rgb(255, 255, 0)">', 'text-align:center']) {
        assert.ok(sanitized.includes(fragment), `sanitizer must keep ${fragment}`);
    }
    assert.equal(sanitizeRichTextHtml(sanitized), sanitized, 'sanitizing is idempotent');
});

test('toolbar actions switch block types, lists and clear formatting', () => {
    const { editor, actions } = openEditor('<p>Section</p>');

    actions.setBlockType('heading2');
    selectText(editor);
    assert.ok(editor.getHTML().startsWith('<h2>Section</h2>'));
    assert.equal(readToolbarState(editor).blockType, 'heading2');

    actions.setBlockType('paragraph');
    actions.toggleBulletList();
    selectText(editor);
    assert.ok(editor.getHTML().startsWith('<ul><li><p>Section</p></li></ul>'));
    assert.equal(readToolbarState(editor).bulletList, true);

    actions.toggleOrderedList();
    selectText(editor);
    assert.ok(editor.getHTML().startsWith('<ol><li><p>Section</p></li></ol>'));
    assert.equal(readToolbarState(editor).orderedList, true);

    actions.toggleOrderedList();
    selectText(editor);
    actions.toggleBold();
    actions.setColor('#00ff00');
    actions.clearFormatting();
    selectText(editor);
    assert.ok(editor.getHTML().startsWith('<p>Section</p>'));
    assert.equal(readToolbarState(editor).bold, false);
    assert.equal(readToolbarState(editor).color, '');
});

test('default options reset font, size, color and highlight, and history can be undone and redone', () => {
    const { editor, actions } = openEditor('<p>Plain</p>');

    actions.setFontFamily(RICH_TEXT_FONTS[0].cssFontFamily);
    actions.setFontSize('24px');
    actions.setColor('#123456');
    actions.setHighlight('#abcdef');
    actions.setFontFamily('');
    actions.setFontSize('');
    actions.setColor('');
    actions.setHighlight('');
    assert.equal(editor.getHTML(), '<p>Plain</p>');

    actions.toggleBold();
    assert.equal(readToolbarState(editor).bold, true);
    actions.undo();
    assert.equal(readToolbarState(editor).bold, false);
    assert.equal(readToolbarState(editor).canRedo, true);
    actions.redo();
    assert.equal(readToolbarState(editor).bold, true);
});

test('content parsed from browser-serialized styles keeps its font and color in the toolbar state', () => {
    const { editor } = openEditor('<p style="text-align: right"><span style="color: rgb(0, 128, 255); font-family: Courier New, Courier, monospace">x</span></p>');
    const state = readToolbarState(editor);

    assert.equal(state.color, '#0080ff');
    assert.equal(state.textAlign, 'right');
    assert.equal(state.fontFamily, 'Courier New, Courier, monospace');
});

test('an emoji replaces the selection, keeps the surrounding style and survives the sanitizer', () => {
    const { editor, actions } = openEditor('<p><strong>Hello</strong> world</p>');

    actions.insertEmoji('👋🏽');
    assert.equal(editor.getHTML(), '<p><strong>👋🏽</strong> world</p>');

    editor.commands.focus('end');
    actions.insertEmoji('👨‍👩‍👧');
    const html = editor.getHTML();
    assert.equal(html, '<p><strong>👋🏽</strong> world👨‍👩‍👧</p>');
    assert.equal(sanitizeRichTextHtml(html), html);

    actions.undo();
    assert.equal(editor.getHTML(), '<p><strong>👋🏽</strong> world</p>');
});
