import styled from 'styled-components';
import { TOUCH_TARGET_SIZE } from '@/shared/styles/formControl';
import { BACKDROP_COLOR, dialogSurfaceStyles, VIEWPORT_GUTTER } from '@/shared/ui/Dialog/Dialog.styles';

const DIALOG_MAX_WIDTH = '440px';

export const Dialog = styled.dialog`
  ${dialogSurfaceStyles}
  inset: 0;
  margin: auto;
  width: min(${DIALOG_MAX_WIDTH}, calc(100vw - ${VIEWPORT_GUTTER}));
  max-height: calc(100dvh - ${VIEWPORT_GUTTER});
  overflow: auto;

  &::backdrop {
    background: ${BACKDROP_COLOR};
  }
`;

export const OptionList = styled.div`
  display: grid;
  gap: 8px;
`;

export const OptionButton = styled.button`
  width: 100%;
  min-height: ${TOUCH_TARGET_SIZE};
  padding: 12px;
  text-align: left;
  overflow-wrap: anywhere;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: ${({ theme }) => theme.components.select.borderRadius};
  color: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  background: ${({ theme }) => theme.components.select.backgroundColor};
  transition: border-color ${({ theme }) => theme.animations.transitionDuration};

  &[aria-pressed='true'] {
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 600;
  }

  &[aria-pressed='true'], &:hover, &:focus-visible {
    border-color: ${({ theme }) => theme.components.select.focusBorderColor};
    outline: 2px solid ${({ theme }) => theme.components.select.focusBorderColor};
    outline-offset: -2px;
  }
`;
