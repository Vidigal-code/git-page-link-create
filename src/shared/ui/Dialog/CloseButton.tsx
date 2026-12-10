import { type JSX } from 'react';
import { FaTimes } from 'react-icons/fa';
import { CloseButtonRoot } from './Dialog.styles';

interface CloseButtonProps {
    label: string;
    onClick: () => void;
    className?: string;
}

/** Icon-only dismiss button shared by every dialog and overlay. */
export function CloseButton({ label, onClick, className }: Readonly<CloseButtonProps>): JSX.Element {
    return (
        <CloseButtonRoot type="button" className={className} aria-label={label} onClick={onClick}>
            <FaTimes aria-hidden="true" />
        </CloseButtonRoot>
    );
}
