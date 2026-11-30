import React, { useId, InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { StyledInput, StyledTextArea, InputLabel } from './Input.styles';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
}

export const Input: React.FC<Readonly<InputProps>> = ({ label, id, ...props }) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
        <div>
            {label && <InputLabel htmlFor={inputId}>{label}</InputLabel>}
            <StyledInput id={inputId} {...props} />
        </div>
    );
};

export const TextArea: React.FC<Readonly<TextAreaProps>> = ({ label, id, ...props }) => {
    const generatedId = useId();
    const textareaId = id || generatedId;

    return (
        <div>
            {label && <InputLabel htmlFor={textareaId}>{label}</InputLabel>}
            <StyledTextArea id={textareaId} {...props} />
        </div>
    );
};
