import React, { useId, useRef, useState } from 'react';
import { SelectField, SelectIcon, SelectLabel, SelectTrigger, SelectValue } from './Select.styles';
import { SelectDialog } from './SelectDialog';
import type { SelectOption } from './types';

export type { SelectOption } from './types';

const OPEN_KEYS: ReadonlySet<string> = new Set(['ArrowDown', 'ArrowUp', 'Home', 'End', 'F4']);

interface SelectProps {
    options: ReadonlyArray<SelectOption>;
    value: string;
    onChange: (value: string) => void;
    label?: string;
    id?: string;
    'aria-label'?: string;
    disabled?: boolean;
    configKey?: 'languageSelect' | 'themeSelect';
    /** Dense variant for toolbars. */
    compact?: boolean;
}

/**
 * Theme-driven replacement for the native select: a button showing the current
 * option that opens the list of choices in a centered modal dialog.
 */
export const Select: React.FC<Readonly<SelectProps>> = ({
    options, value, onChange, label, id, 'aria-label': ariaLabel, disabled, configKey, compact,
}) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    const dialogId = `${selectId}-dialog`;
    const triggerRef = useRef<HTMLButtonElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const selected = options.find((option) => option.value === value);

    const close = (): void => {
        setIsOpen(false);
        triggerRef.current?.focus();
    };
    const choose = (nextValue: string): void => {
        if (nextValue !== value) onChange(nextValue);
        close();
    };

    return (
        <SelectField $compact={compact}>
            {label && <SelectLabel htmlFor={selectId}>{label}</SelectLabel>}
            <SelectTrigger ref={triggerRef} id={selectId} type="button" role="combobox" $configKey={configKey} $compact={compact}
                aria-label={ariaLabel} aria-haspopup="dialog" aria-expanded={isOpen} aria-controls={isOpen ? dialogId : undefined}
                data-value={value} disabled={disabled} onClick={() => setIsOpen(true)}
                onKeyDown={(event) => {
                    if (!OPEN_KEYS.has(event.key)) return;
                    event.preventDefault();
                    setIsOpen(true);
                }}>
                <SelectValue style={selected?.fontFamily ? { fontFamily: selected.fontFamily } : undefined}>{selected?.label}</SelectValue>
                <SelectIcon aria-hidden="true">▼</SelectIcon>
            </SelectTrigger>
            {isOpen && <SelectDialog id={dialogId} title={label || ariaLabel || selected?.label || ''}
                options={options} value={value} onSelect={choose} onDismiss={close} />}
        </SelectField>
    );
};
