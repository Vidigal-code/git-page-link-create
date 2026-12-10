import { useLayoutEffect, useRef, useState, type JSX, type MouseEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { EmojiPicker } from 'frimousse';
import { useI18n } from '@/shared/lib/i18n';
import { COMPACT_VIEWPORT_QUERY } from '@/shared/styles/formControl';
import { CloseButton } from '@/shared/ui/Dialog/CloseButton';
import { DialogHeader } from '@/shared/ui/Dialog/Dialog.styles';
import { isBackdropClick, useModalDialog } from '@/shared/ui/Dialog/useModalDialog';
import { Dialog, Picker, SearchRow } from './EmojiPicker.styles';
import { EMOJI_POPOVER_SIZE, emojiColumnsForWidth, MAX_EMOJI_COLUMNS, placeBesideAnchor } from './layout';

export interface EmojiPickerLabels {
    title: string;
    search: string;
    skinTone: string;
    loading: string;
    empty: string;
    close: string;
}

interface EmojiPickerDialogProps {
    id: string;
    /** Control that opened the picker; on wide screens the picker floats beside it. */
    anchorRef: RefObject<HTMLElement | null>;
    labels: EmojiPickerLabels;
    onSelect: (emoji: string) => void;
    onDismiss: () => void;
}

function isCompactViewport(): boolean {
    return window.matchMedia(COMPACT_VIEWPORT_QUERY).matches;
}

/** Typing starts a search right away, except on touch-first screens where it would only raise the keyboard. */
function focusSearch(dialog: HTMLDialogElement): void {
    if (!isCompactViewport()) dialog.querySelector<HTMLInputElement>('input')?.focus();
}

/**
 * Searchable catalog of every emoji, grouped by category and with skin tone choice.
 * Opens as a modal dialog: a panel beside its trigger on wide screens, a full-width modal on small ones.
 */
export function EmojiPickerDialog({ id, anchorRef, labels, onSelect, onDismiss }: Readonly<EmojiPickerDialogProps>): JSX.Element {
    const { locale } = useI18n();
    const dialogRef = useModalDialog(focusSearch);
    const pickerRef = useRef<HTMLDivElement>(null);
    const [columns, setColumns] = useState(MAX_EMOJI_COLUMNS);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        const picker = pickerRef.current;
        if (!dialog || !picker) return;
        const syncLayout = (): void => {
            const anchor = anchorRef.current;
            if (anchor && !isCompactViewport()) {
                const viewport = { width: window.innerWidth, height: window.innerHeight };
                const placement = placeBesideAnchor(anchor.getBoundingClientRect(), EMOJI_POPOVER_SIZE, viewport);
                dialog.style.setProperty('--emoji-picker-top', `${placement.top}px`);
                dialog.style.setProperty('--emoji-picker-left', `${placement.left}px`);
                dialog.style.setProperty('--emoji-picker-height', `${placement.height}px`);
            }
            setColumns(emojiColumnsForWidth(picker.clientWidth));
        };
        syncLayout();
        window.addEventListener('resize', syncLayout);
        return () => window.removeEventListener('resize', syncLayout);
    }, [anchorRef, dialogRef]);

    const dismissBackdrop = (event: MouseEvent<HTMLDialogElement>): void => {
        if (isBackdropClick(event)) onDismiss();
    };
    const select = (emoji: string): void => {
        // Closing first hands focus back to the page, so the caller can put the emoji where the caret was.
        dialogRef.current?.close();
        onSelect(emoji);
    };

    return createPortal(
        <Dialog ref={dialogRef} id={id} aria-labelledby={`${id}-title`}
            onClose={(event) => { if (!event.currentTarget.open) onDismiss(); }} onClick={dismissBackdrop}>
            <DialogHeader>
                <h2 id={`${id}-title`}>{labels.title}</h2>
                <CloseButton label={labels.close} onClick={onDismiss} />
            </DialogHeader>
            <Picker ref={pickerRef} locale={locale} columns={columns} onEmojiSelect={({ emoji }) => select(emoji)}>
                <SearchRow>
                    <EmojiPicker.Search aria-label={labels.search} placeholder={labels.search} />
                    <EmojiPicker.SkinToneSelector aria-label={labels.skinTone} title={labels.skinTone} />
                </SearchRow>
                <EmojiPicker.Viewport>
                    <EmojiPicker.Loading>{labels.loading}</EmojiPicker.Loading>
                    <EmojiPicker.Empty>{labels.empty}</EmojiPicker.Empty>
                    <EmojiPicker.List />
                </EmojiPicker.Viewport>
            </Picker>
        </Dialog>,
        document.body,
    );
}
