import React, { useId } from 'react';
import { StyledSelect, SelectLabel, SelectWrapper, SelectIcon } from './Select.styles';

interface SelectOption {
    value: string;
    label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    options: SelectOption[];
    label?: string;
    configKey?: 'languageSelect' | 'themeSelect';
}

export const Select: React.FC<Readonly<SelectProps>> = ({ options, label, configKey, id, ...props }) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    return (
        <div>
            {label && <SelectLabel htmlFor={selectId}>{label}</SelectLabel>}
            <SelectWrapper>
                <StyledSelect id={selectId} $configKey={configKey} {...props}>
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
        </div>
    );
};
