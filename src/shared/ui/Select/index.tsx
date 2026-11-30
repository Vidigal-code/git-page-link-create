import React, { useId, useRef, useState } from 'react';
import { StyledSelect, SelectLabel, SelectWrapper, SelectIcon } from './Select.styles';
import { SelectDialog } from './SelectDialog';

interface SelectOption {
    value: string;
    label: string;
}

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'multiple' | 'size'> {
    options: ReadonlyArray<SelectOption>;
    label?: string;
    configKey?: 'languageSelect' | 'themeSelect';
}

export const Select: React.FC<Readonly<SelectProps>> = ({ options, label, configKey, id, ...props }) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    const selectRef = useRef<HTMLSelectElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const openDialog = (): void => {
        if (props.disabled) return;
        selectRef.current?.focus();
        setIsOpen(true);
    };
    const chooseOption = (value: string): void => {
        const select = selectRef.current;
        if (!select) return;
        select.value = value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        setIsOpen(false);
    };
    return (
        <div style={{ minWidth: 0, maxWidth: '100%' }}>
            {label && <SelectLabel htmlFor={selectId}>{label}</SelectLabel>}
            <SelectWrapper>
                <StyledSelect id={selectId} ref={selectRef} $configKey={configKey} {...props}
                    aria-haspopup="dialog" aria-expanded={isOpen} aria-controls={isOpen ? `${selectId}-dialog` : undefined}
                    onPointerDown={(event) => { event.preventDefault(); openDialog(); }}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={(event) => { event.preventDefault(); openDialog(); }}
                    onKeyDown={(event) => {
                        if (['Enter', ' ', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'F4'].includes(event.key)) {
                            event.preventDefault();
                            openDialog();
                        }
                    }}>
                    {options.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                            hidden={option.value.startsWith('__')}
                        >
                            {option.label}
                        </option>
                    ))}
                </StyledSelect>
                <SelectIcon>▼</SelectIcon>
            </SelectWrapper>
            {isOpen && <SelectDialog id={`${selectId}-dialog`} title={label || props['aria-label'] || selectRef.current?.selectedOptions[0]?.text || ''}
                options={options} value={selectRef.current?.value || ''} onSelect={chooseOption} onDismiss={() => setIsOpen(false)} />}
        </div>
    );
};
