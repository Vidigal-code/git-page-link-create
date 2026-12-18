import React, { ButtonHTMLAttributes } from 'react';
import Link from 'next/link';
import { StyledButton, SecondaryButton } from './Button.styles';

export { ButtonRow, ButtonStack } from './Button.styles';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary';
    children: React.ReactNode;
    as?: React.ElementType;
}

export const Button: React.FC<Readonly<ButtonProps>> = ({
    variant = 'primary',
    children,
    as,
    ...props
}) => {
    const Component: React.ElementType = variant === 'secondary' ? SecondaryButton : StyledButton;

    return <Component as={as} {...props}>{children}</Component>;
};

type LinkButtonProps = Omit<React.ComponentProps<typeof Link>, 'as' | 'legacyBehavior' | 'passHref'> & {
    readonly variant?: 'primary' | 'secondary';
};

export function LinkButton({ variant = 'primary', ...props }: Readonly<LinkButtonProps>): React.JSX.Element {
    if (variant === 'secondary') return <SecondaryButton as={Link} {...props} />;
    return <StyledButton as={Link} {...props} />;
}
