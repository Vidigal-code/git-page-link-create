import type { Editor } from '@tiptap/core';
import { toHexColor } from '@/shared/lib/richText/colors';

export type BlockType = 'paragraph' | 'heading1' | 'heading2' | 'heading3';
export type TextAlignment = 'left' | 'center' | 'right' | 'justify';

export const BLOCK_TYPES: readonly BlockType[] = ['paragraph', 'heading1', 'heading2', 'heading3'];
export const TEXT_ALIGNMENTS: readonly TextAlignment[] = ['left', 'center', 'right', 'justify'];

const HEADING_LEVEL_BY_BLOCK: Readonly<Record<Exclude<BlockType, 'paragraph'>, 1 | 2 | 3>> = {
    heading1: 1,
    heading2: 2,
    heading3: 3,
};

export interface ToolbarState {
    blockType: BlockType;
    bold: boolean;
    italic: boolean;
    underline: boolean;
    strike: boolean;
    fontFamily: string;
    fontSize: string;
    color: string;
    highlight: string;
    textAlign: TextAlignment;
    bulletList: boolean;
    orderedList: boolean;
    canUndo: boolean;
    canRedo: boolean;
}

export const INITIAL_TOOLBAR_STATE: ToolbarState = {
    blockType: 'paragraph',
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    fontFamily: '',
    fontSize: '',
    color: '',
    highlight: '',
    textAlign: 'left',
    bulletList: false,
    orderedList: false,
    canUndo: false,
    canRedo: false,
};

export interface ToolbarActions {
    undo: () => void;
    redo: () => void;
    setBlockType: (blockType: BlockType) => void;
    toggleBold: () => void;
    toggleItalic: () => void;
    toggleUnderline: () => void;
    toggleStrike: () => void;
    setFontFamily: (cssFontFamily: string) => void;
    setFontSize: (fontSize: string) => void;
    setColor: (color: string) => void;
    setHighlight: (color: string) => void;
    setTextAlign: (alignment: TextAlignment) => void;
    toggleBulletList: () => void;
    toggleOrderedList: () => void;
    clearFormatting: () => void;
    insertEmoji: (emoji: string) => void;
}

function readBlockType(editor: Editor): BlockType {
    const heading = (Object.keys(HEADING_LEVEL_BY_BLOCK) as Array<keyof typeof HEADING_LEVEL_BY_BLOCK>)
        .find((block) => editor.isActive('heading', { level: HEADING_LEVEL_BY_BLOCK[block] }));
    return heading ?? 'paragraph';
}

function readTextAlign(editor: Editor): TextAlignment {
    return TEXT_ALIGNMENTS.find((alignment) => editor.isActive({ textAlign: alignment })) ?? 'left';
}

export function readToolbarState(editor: Editor): ToolbarState {
    const textStyle = editor.getAttributes('textStyle');
    return {
        blockType: readBlockType(editor),
        bold: editor.isActive('bold'),
        italic: editor.isActive('italic'),
        underline: editor.isActive('underline'),
        strike: editor.isActive('strike'),
        fontFamily: textStyle.fontFamily ?? '',
        fontSize: textStyle.fontSize ?? '',
        color: toHexColor(textStyle.color),
        highlight: toHexColor(editor.getAttributes('highlight').color),
        textAlign: readTextAlign(editor),
        bulletList: editor.isActive('bulletList'),
        orderedList: editor.isActive('orderedList'),
        canUndo: editor.can().undo(),
        canRedo: editor.can().redo(),
    };
}

export function createToolbarActions(editor: Editor): ToolbarActions {
    const chain = () => editor.chain().focus();
    return {
        undo: () => { chain().undo().run(); },
        redo: () => { chain().redo().run(); },
        setBlockType: (blockType) => {
            if (blockType === 'paragraph') chain().setParagraph().run();
            else chain().setHeading({ level: HEADING_LEVEL_BY_BLOCK[blockType] }).run();
        },
        toggleBold: () => { chain().toggleBold().run(); },
        toggleItalic: () => { chain().toggleItalic().run(); },
        toggleUnderline: () => { chain().toggleUnderline().run(); },
        toggleStrike: () => { chain().toggleStrike().run(); },
        setFontFamily: (cssFontFamily) => {
            if (cssFontFamily) chain().setFontFamily(cssFontFamily).run();
            else chain().unsetFontFamily().run();
        },
        setFontSize: (fontSize) => {
            if (fontSize) chain().setFontSize(fontSize).run();
            else chain().unsetFontSize().run();
        },
        setColor: (color) => {
            if (color) chain().setColor(color).run();
            else chain().unsetColor().run();
        },
        setHighlight: (color) => {
            if (color) chain().setHighlight({ color }).run();
            else chain().unsetHighlight().run();
        },
        setTextAlign: (alignment) => { chain().setTextAlign(alignment).run(); },
        toggleBulletList: () => { chain().toggleBulletList().run(); },
        toggleOrderedList: () => { chain().toggleOrderedList().run(); },
        clearFormatting: () => { chain().unsetAllMarks().clearNodes().run(); },
        insertEmoji: (emoji) => { chain().insertContent(emoji).run(); },
    };
}
