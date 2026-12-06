import React, { useId, useRef, useState } from 'react';
import { FaRegSmile } from 'react-icons/fa';
import { EmojiPickerDialog, type EmojiPickerLabels } from '@/shared/ui/EmojiPicker';
import { ToolbarButton } from './RichTextEditor.styles';

interface EmojiToolbarButtonProps {
    labels: EmojiPickerLabels;
    disabled: boolean;
    onSelect: (emoji: string) => void;
}

/** Toolbar control that opens the emoji picker and hands the chosen emoji to the editor. */
export function EmojiToolbarButton({ labels, disabled, onSelect }: Readonly<EmojiToolbarButtonProps>): React.JSX.Element {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const dialogId = useId();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <ToolbarButton ref={triggerRef} type="button" title={labels.title} aria-label={labels.title} aria-haspopup="dialog"
                aria-expanded={isOpen} aria-controls={isOpen ? dialogId : undefined} disabled={disabled} onClick={() => setIsOpen(true)}>
                <FaRegSmile aria-hidden="true" />
            </ToolbarButton>
            {isOpen && <EmojiPickerDialog id={dialogId} anchorRef={triggerRef} labels={labels}
                onSelect={onSelect} onDismiss={() => setIsOpen(false)} />}
        </>
    );
}
