import { type KeyboardEvent, type MouseEvent, type JSX } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '@/shared/lib/i18n';
import { PLACEHOLDER_OPTION_PREFIX, type SelectOption } from './types';
import { CloseButton } from '@/shared/ui/Dialog/CloseButton';
import { DialogHeader } from '@/shared/ui/Dialog/Dialog.styles';
import { isBackdropClick, useModalDialog } from '@/shared/ui/Dialog/useModalDialog';
import { Dialog, OptionList, OptionButton } from './SelectDialog.styles';

interface SelectDialogProps {
    id: string;
    title: string;
    options: ReadonlyArray<SelectOption>;
    value: string;
    onSelect: (value: string) => void;
    onDismiss: () => void;
}

function navigateOptions(event: KeyboardEvent<HTMLDivElement>): void {
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
    const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const positions: Record<string, number> = {
        ArrowDown: (currentIndex + 1) % buttons.length,
        ArrowUp: (currentIndex - 1 + buttons.length) % buttons.length,
        Home: 0,
        End: buttons.length - 1,
    };
    const nextIndex = positions[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    buttons[nextIndex]?.focus();
}

function containFocus(event: KeyboardEvent<HTMLDialogElement>): void {
    if (event.key !== 'Tab') return;
    const buttons = event.currentTarget.querySelectorAll('button');
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    const next = event.shiftKey ? last : first;
    const boundary = event.shiftKey ? first : last;
    if (document.activeElement === boundary) {
        event.preventDefault();
        next?.focus();
    }
}

export function SelectDialog({ id, title, options, value, onSelect, onDismiss }: Readonly<SelectDialogProps>): JSX.Element {
    const dialogRef = useModalDialog((dialog) => dialog.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus());
    const { locale } = useI18n();
    const closeLabel = { en: 'Close', pt: 'Fechar', es: 'Cerrar' }[locale];

    const dismissBackdrop = (event: MouseEvent<HTMLDialogElement>): void => {
        if (!isBackdropClick(event)) return;
        event.preventDefault();
        event.stopPropagation();
        onDismiss();
    };

    return createPortal(
        <Dialog ref={dialogRef} id={id} aria-labelledby={`${id}-title`}
            onClose={(event) => { if (!event.currentTarget.open) onDismiss(); }} onClick={dismissBackdrop} onKeyDown={containFocus}>
            <DialogHeader>
                <h2 id={`${id}-title`}>{title}</h2>
                <CloseButton label={closeLabel} onClick={onDismiss} />
            </DialogHeader>
            <OptionList onKeyDown={navigateOptions}>
                {options.filter((option) => !option.value.startsWith(PLACEHOLDER_OPTION_PREFIX)).map((option) => (
                    <OptionButton key={option.value} type="button" aria-pressed={option.value === value} data-value={option.value}
                        style={option.fontFamily ? { fontFamily: option.fontFamily } : undefined} onClick={() => onSelect(option.value)}>
                        {option.label}
                    </OptionButton>
                ))}
            </OptionList>
        </Dialog>,
        document.body,
    );
}
