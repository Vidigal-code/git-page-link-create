import React, { useEffect, useId, useMemo, useRef } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { useI18n } from '@/shared/lib/i18n';
import { createRichTextExtensions } from '@/shared/lib/richText/extensions';
import { InputLabel } from '@/shared/ui/Input/Input.styles';
import { RichTextToolbar, type ToolbarLabels } from './RichTextToolbar';
import { createToolbarActions, INITIAL_TOOLBAR_STATE, readToolbarState } from './toolbarModel';
import { EditorField, EditorSurface } from './RichTextEditor.styles';
import { isSubmitShortcut } from './submitShortcut';

const LIST_ITEM_NODE = 'listItem';
const TOUCH_KEYBOARD_QUERY = '(pointer: coarse)';

export interface RichTextEditorProps {
    label: string;
    value: string;
    onChange: (html: string) => void;
    /** Called when Enter is pressed to submit the content; Shift+Enter still breaks the line. */
    onSubmit?: () => void;
    /** Places the caret in the editor as soon as it is ready. */
    autoFocus?: boolean;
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

export const RichTextEditor: React.FC<Readonly<RichTextEditorProps>> = ({
    label, value, onChange, onSubmit, autoFocus = false,
}) => {
    const { t } = useI18n();
    const labelId = useId();
    const onChangeRef = useRef(onChange);
    const onSubmitRef = useRef(onSubmit);
    useEffect(() => {
        onChangeRef.current = onChange;
        onSubmitRef.current = onSubmit;
    }, [onChange, onSubmit]);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: createRichTextExtensions(),
        content: value,
        autofocus: autoFocus ? 'end' : false,
        editorProps: {
            attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-labelledby': labelId },
            handleKeyDown: (view, event) => {
                const submit = onSubmitRef.current;
                if (!submit) return false;
                const insideList = view.state.selection.$from.node(-1)?.type.name === LIST_ITEM_NODE;
                const touchKeyboard = globalThis.matchMedia(TOUCH_KEYBOARD_QUERY).matches;
                if (!isSubmitShortcut(event, { insideList, touchKeyboard })) return false;
                submit();
                return true;
            },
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
