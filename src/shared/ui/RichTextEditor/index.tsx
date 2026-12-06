import React, { useEffect, useId, useMemo, useRef } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { useI18n } from '@/shared/lib/i18n';
import { createRichTextExtensions } from '@/shared/lib/richText/extensions';
import { InputLabel } from '@/shared/ui/Input/Input.styles';
import { RichTextToolbar, type ToolbarLabels } from './RichTextToolbar';
import { createToolbarActions, INITIAL_TOOLBAR_STATE, readToolbarState } from './toolbarModel';
import { EditorField, EditorSurface } from './RichTextEditor.styles';

export interface RichTextEditorProps {
    label: string;
    value: string;
    onChange: (html: string) => void;
}

const LABEL_KEYS: readonly (keyof ToolbarLabels)[] = [
    'toolbar', 'undo', 'redo', 'blockType', 'paragraph', 'heading1', 'heading2', 'heading3',
    'bold', 'italic', 'underline', 'strikethrough', 'fontFamily', 'defaultFont', 'fontSize', 'defaultSize',
    'textColor', 'highlight', 'removeHighlight', 'alignLeft', 'alignCenter', 'alignRight', 'alignJustify',
    'bulletList', 'orderedList', 'clearFormatting',
    'emoji', 'emojiSearch', 'emojiSkinTone', 'emojiLoading', 'emojiEmpty', 'emojiClose',
];

export function buildToolbarLabels(translate: (key: string) => string): ToolbarLabels {
    return Object.fromEntries(LABEL_KEYS.map((key) => [key, translate(`richTextEditor.${key}`)])) as unknown as ToolbarLabels;
}

export const RichTextEditor: React.FC<Readonly<RichTextEditorProps>> = ({ label, value, onChange }) => {
    const { t } = useI18n();
    const labelId = useId();
    const onChangeRef = useRef(onChange);
    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: createRichTextExtensions(),
        content: value,
        editorProps: {
            attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-labelledby': labelId },
        },
        onUpdate: ({ editor: instance }) => onChangeRef.current(instance.getHTML()),
    });
    const state = useEditorState({
        editor,
        selector: ({ editor: instance }) => (instance ? readToolbarState(instance) : INITIAL_TOOLBAR_STATE),
    });
    const actions = useMemo(() => (editor ? createToolbarActions(editor) : null), [editor]);
    const labels = useMemo(() => buildToolbarLabels(t), [t]);

    return (
        <EditorField>
            <InputLabel as="span" id={labelId}>{label}</InputLabel>
            <div>
                <RichTextToolbar state={state ?? INITIAL_TOOLBAR_STATE} actions={actions} labels={labels} />
                <EditorSurface>
                    <EditorContent editor={editor} />
                </EditorSurface>
            </div>
        </EditorField>
    );
};
