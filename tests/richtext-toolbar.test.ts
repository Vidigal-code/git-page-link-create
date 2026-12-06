import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import theme from '../public/layouts/templates/matrix-dark.json';
import { RichTextToolbar, type ToolbarLabels } from '../src/shared/ui/RichTextEditor/RichTextToolbar';
import { buildToolbarLabels, RichTextEditor } from '../src/shared/ui/RichTextEditor';
import { INITIAL_TOOLBAR_STATE, type ToolbarActions, type ToolbarState } from '../src/shared/ui/RichTextEditor/toolbarModel';
import { I18nProvider } from '../src/shared/lib/i18n';

const labels = buildToolbarLabels((key) => key.replace('richTextEditor.', 'label:'));

/** Labels of the toolbar itself, of the selected options and of the emoji picker, which only renders once opened. */
const CLOSED_TOOLBAR_HIDDEN_LABELS: ReadonlySet<string> = new Set([
    'toolbar', 'paragraph', 'heading1', 'heading2', 'heading3', 'defaultFont', 'defaultSize',
    'emojiSearch', 'emojiSkinTone', 'emojiLoading', 'emojiEmpty', 'emojiClose',
]);

function render(element: React.ReactElement): string {
    return renderToStaticMarkup(createElement(ThemeProvider, { theme: { ...theme, mode: 'dark' as const }, children: element }));
}

function renderToolbar(state: Partial<ToolbarState>, actions: ToolbarActions | null = null): string {
    return render(createElement(RichTextToolbar, { state: { ...INITIAL_TOOLBAR_STATE, ...state }, actions, labels }));
}

test('the toolbar exposes every control with an accessible name and the catalog of fonts and sizes', () => {
    const html = renderToolbar({});

    assert.match(html, /role="toolbar"[^>]*aria-label="label:toolbar"/);
    for (const key of Object.keys(labels) as Array<keyof ToolbarLabels>) {
        if (CLOSED_TOOLBAR_HIDDEN_LABELS.has(key)) continue;
        assert.ok(html.includes(`aria-label="label:${key}"`), key);
    }
    assert.match(html, /aria-label="label:blockType"[^>]*data-value="paragraph"[^>]*>.*?label:paragraph/);
    assert.match(html, /aria-label="label:fontFamily"[^>]*data-value=""[^>]*>.*?label:defaultFont/);
    assert.match(html, /aria-label="label:fontSize"[^>]*data-value=""[^>]*>.*?label:defaultSize/);
    assert.doesNotMatch(html, /<select/);
});

test('without an editor every control is disabled and only the default alignment is pressed', () => {
    const html = renderToolbar({});

    assert.equal((html.match(/<(?:button|select|input)\b[^>]*\bdisabled=""/g) ?? []).length, (html.match(/<(?:button|select|input)\b/g) ?? []).length);
    assert.equal((html.match(/aria-pressed="true"/g) ?? []).length, 1);
    assert.match(html, /aria-label="label:alignLeft" aria-pressed="true"/);
});

test('active marks, alignment, lists and colors are reflected in the controls', () => {
    const noop = () => undefined;
    const actions: ToolbarActions = {
        undo: noop, redo: noop, setBlockType: noop, toggleBold: noop, toggleItalic: noop, toggleUnderline: noop,
        toggleStrike: noop, setFontFamily: noop, setFontSize: noop, setColor: noop, setHighlight: noop,
        setTextAlign: noop, toggleBulletList: noop, toggleOrderedList: noop, clearFormatting: noop, insertEmoji: noop,
    };
    const html = renderToolbar({
        bold: true, strike: true, textAlign: 'center', orderedList: true, blockType: 'heading1',
        fontFamily: 'Georgia, Times New Roman, serif', fontSize: '24px', color: '#ff0000', highlight: '#00ff00',
        canUndo: true,
    }, actions);

    for (const key of ['bold', 'strikethrough', 'alignCenter', 'orderedList']) {
        assert.ok(new RegExp(`aria-label="label:${key}"[^>]*aria-pressed="true"`).test(html), key);
    }
    for (const key of ['italic', 'alignLeft', 'bulletList']) {
        assert.ok(new RegExp(`aria-label="label:${key}"[^>]*aria-pressed="false"`).test(html), key);
    }
    assert.ok(html.includes('aria-label="label:redo" disabled=""'));
    assert.doesNotMatch(html, /aria-label="label:undo" disabled=""/);
    assert.match(html, /aria-label="label:fontFamily"[^>]*data-value="5"[^>]*><span style="font-family:Georgia[^"]*"[^>]*>Georgia</);
    assert.match(html, /aria-label="label:blockType"[^>]*data-value="heading1"[^>]*>.*?label:heading1/);
    assert.match(html, /aria-label="label:fontSize"[^>]*data-value="24px"[^>]*>.*?>24</);
    assert.match(html, /aria-label="label:textColor"[^>]*value="#ff0000"/);
    assert.match(html, /aria-label="label:highlight"[^>]*value="#00ff00"/);
});

test('the editor renders its label, toolbar and surface before the browser mounts the document', () => {
    const html = render(createElement(I18nProvider, {
        children: createElement(RichTextEditor, { label: 'Job description', value: '<p>x</p>', onChange: () => undefined }),
    }));

    assert.match(html, /<span[^>]*id="([^"]+)"[^>]*>Job description<\/span>/);
    assert.match(html, /role="toolbar"/);
    assert.ok(html.includes('aria-label="label:bold"') === false, 'labels come from translations, not test placeholders');
});
