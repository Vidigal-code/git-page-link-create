import React from 'react';
import {
    FaAlignCenter,
    FaAlignJustify,
    FaAlignLeft,
    FaAlignRight,
    FaBold,
    FaEraser,
    FaItalic,
    FaListOl,
    FaListUl,
    FaRedo,
    FaRemoveFormat,
    FaStrikethrough,
    FaUnderline,
    FaUndo,
} from 'react-icons/fa';
import { findRichTextFont, RICH_TEXT_FONTS, RICH_TEXT_FONT_SIZES } from '@/shared/lib/richText/fonts';
import {
    BLOCK_TYPES,
    TEXT_ALIGNMENTS,
    type BlockType,
    type TextAlignment,
    type ToolbarActions,
    type ToolbarState,
} from './toolbarModel';
import { Select, type SelectOption } from '@/shared/ui/Select';
import type { EmojiPickerLabels } from '@/shared/ui/EmojiPicker';
import { EmojiToolbarButton } from './EmojiToolbarButton';
import { ColorInput, Toolbar, ToolbarButton, ToolbarGroup } from './RichTextEditor.styles';

export interface ToolbarLabels {
    toolbar: string;
    undo: string;
    redo: string;
    blockType: string;
    paragraph: string;
    heading1: string;
    heading2: string;
    heading3: string;
    bold: string;
    italic: string;
    underline: string;
    strikethrough: string;
    fontFamily: string;
    defaultFont: string;
    fontSize: string;
    defaultSize: string;
    textColor: string;
    highlight: string;
    removeHighlight: string;
    alignLeft: string;
    alignCenter: string;
    alignRight: string;
    alignJustify: string;
    bulletList: string;
    orderedList: string;
    clearFormatting: string;
    emoji: string;
    emojiSearch: string;
    emojiSkinTone: string;
    emojiLoading: string;
    emojiEmpty: string;
    emojiClose: string;
}

interface RichTextToolbarProps {
    state: ToolbarState;
    actions: ToolbarActions | null;
    labels: ToolbarLabels;
}

const DEFAULT_TEXT_COLOR = '#000000';
const DEFAULT_HIGHLIGHT_COLOR = '#ffff00';

const BLOCK_LABEL_KEY: Readonly<Record<BlockType, keyof ToolbarLabels>> = {
    paragraph: 'paragraph',
    heading1: 'heading1',
    heading2: 'heading2',
    heading3: 'heading3',
};

const ALIGNMENT_ICONS: Readonly<Record<TextAlignment, { icon: React.ReactElement; labelKey: keyof ToolbarLabels }>> = {
    left: { icon: <FaAlignLeft aria-hidden="true" />, labelKey: 'alignLeft' },
    center: { icon: <FaAlignCenter aria-hidden="true" />, labelKey: 'alignCenter' },
    right: { icon: <FaAlignRight aria-hidden="true" />, labelKey: 'alignRight' },
    justify: { icon: <FaAlignJustify aria-hidden="true" />, labelKey: 'alignJustify' },
};

interface ToggleButtonProps {
    label: string;
    active: boolean;
    disabled: boolean;
    onClick: () => void;
    children: React.ReactNode;
}

function ToggleButton({ label, active, disabled, onClick, children }: Readonly<ToggleButtonProps>): React.JSX.Element {
    return (
        <ToolbarButton type="button" title={label} aria-label={label} aria-pressed={active} $active={active} disabled={disabled} onClick={onClick}>
            {children}
        </ToolbarButton>
    );
}

export function RichTextToolbar({ state, actions, labels }: Readonly<RichTextToolbarProps>): React.JSX.Element {
    const disabled = actions === null;
    const call = <T extends unknown[]>(action: ((...args: T) => void) | undefined) => (...args: T) => action?.(...args);
    const blockTypeOptions: SelectOption[] = BLOCK_TYPES.map((blockType) => ({ value: blockType, label: labels[BLOCK_LABEL_KEY[blockType]] }));
    const fontOptions: SelectOption[] = [
        { value: '', label: labels.defaultFont },
        ...RICH_TEXT_FONTS.map((font) => ({ value: font.id, label: font.label, fontFamily: font.cssFontFamily })),
    ];
    const fontSizeOptions: SelectOption[] = [
        { value: '', label: labels.defaultSize },
        ...RICH_TEXT_FONT_SIZES.map((size) => ({ value: size, label: size.replace('px', '') })),
    ];
    const emojiLabels: EmojiPickerLabels = {
        title: labels.emoji,
        search: labels.emojiSearch,
        skinTone: labels.emojiSkinTone,
        loading: labels.emojiLoading,
        empty: labels.emojiEmpty,
        close: labels.emojiClose,
    };

    return (
        <Toolbar role="toolbar" aria-label={labels.toolbar}>
            <ToolbarGroup>
                <ToolbarButton type="button" title={labels.undo} aria-label={labels.undo} disabled={disabled || !state.canUndo} onClick={call(actions?.undo)}>
                    <FaUndo aria-hidden="true" />
                </ToolbarButton>
                <ToolbarButton type="button" title={labels.redo} aria-label={labels.redo} disabled={disabled || !state.canRedo} onClick={call(actions?.redo)}>
                    <FaRedo aria-hidden="true" />
                </ToolbarButton>
            </ToolbarGroup>

            <ToolbarGroup>
                <Select compact aria-label={labels.blockType} options={blockTypeOptions} value={state.blockType} disabled={disabled} onChange={(value) => actions?.setBlockType(value as BlockType)} />
                <Select compact aria-label={labels.fontFamily} options={fontOptions} value={findRichTextFont(state.fontFamily)?.id ?? ''} disabled={disabled} onChange={(value) => actions?.setFontFamily(RICH_TEXT_FONTS.find((font) => font.id === value)?.cssFontFamily ?? '')} />
                <Select compact aria-label={labels.fontSize} options={fontSizeOptions} value={state.fontSize} disabled={disabled} onChange={(value) => actions?.setFontSize(value)} />
            </ToolbarGroup>

            <ToolbarGroup>
                <ToggleButton label={labels.bold} active={state.bold} disabled={disabled} onClick={call(actions?.toggleBold)}><FaBold aria-hidden="true" /></ToggleButton>
                <ToggleButton label={labels.italic} active={state.italic} disabled={disabled} onClick={call(actions?.toggleItalic)}><FaItalic aria-hidden="true" /></ToggleButton>
                <ToggleButton label={labels.underline} active={state.underline} disabled={disabled} onClick={call(actions?.toggleUnderline)}><FaUnderline aria-hidden="true" /></ToggleButton>
                <ToggleButton label={labels.strikethrough} active={state.strike} disabled={disabled} onClick={call(actions?.toggleStrike)}><FaStrikethrough aria-hidden="true" /></ToggleButton>
            </ToolbarGroup>

            <ToolbarGroup>
                <ColorInput type="color" title={labels.textColor} aria-label={labels.textColor} value={state.color || DEFAULT_TEXT_COLOR} disabled={disabled} onChange={(event) => actions?.setColor(event.target.value)} />
                <ColorInput type="color" title={labels.highlight} aria-label={labels.highlight} value={state.highlight || DEFAULT_HIGHLIGHT_COLOR} disabled={disabled} onChange={(event) => actions?.setHighlight(event.target.value)} />
                <ToolbarButton type="button" title={labels.removeHighlight} aria-label={labels.removeHighlight} disabled={disabled || !state.highlight} onClick={() => actions?.setHighlight('')}>
                    <FaEraser aria-hidden="true" />
                </ToolbarButton>
            </ToolbarGroup>

            <ToolbarGroup>
                {TEXT_ALIGNMENTS.map((alignment) => (
                    <ToggleButton key={alignment} label={labels[ALIGNMENT_ICONS[alignment].labelKey]} active={state.textAlign === alignment} disabled={disabled} onClick={() => actions?.setTextAlign(alignment)}>
                        {ALIGNMENT_ICONS[alignment].icon}
                    </ToggleButton>
                ))}
            </ToolbarGroup>

            <ToolbarGroup>
                <ToggleButton label={labels.bulletList} active={state.bulletList} disabled={disabled} onClick={call(actions?.toggleBulletList)}><FaListUl aria-hidden="true" /></ToggleButton>
                <ToggleButton label={labels.orderedList} active={state.orderedList} disabled={disabled} onClick={call(actions?.toggleOrderedList)}><FaListOl aria-hidden="true" /></ToggleButton>
                <ToolbarButton type="button" title={labels.clearFormatting} aria-label={labels.clearFormatting} disabled={disabled} onClick={call(actions?.clearFormatting)}>
                    <FaRemoveFormat aria-hidden="true" />
                </ToolbarButton>
            </ToolbarGroup>

            <ToolbarGroup>
                <EmojiToolbarButton labels={emojiLabels} disabled={disabled} onSelect={(emoji) => actions?.insertEmoji(emoji)} />
            </ToolbarGroup>
        </Toolbar>
    );
}
