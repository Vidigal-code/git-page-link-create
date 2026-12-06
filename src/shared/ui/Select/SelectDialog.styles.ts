import styled from 'styled-components';
import { TOUCH_TARGET_SIZE } from '@/shared/styles/formControl';

const DIALOG_MAX_WIDTH = '440px';
const VIEWPORT_GUTTER = '32px';
const BACKDROP_COLOR = 'rgb(0 0 0 / 70%)';

export const Dialog = styled.dialog`
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(${DIALOG_MAX_WIDTH}, calc(100vw - ${VIEWPORT_GUTTER}));
  max-height: calc(100dvh - ${VIEWPORT_GUTTER});
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: ${({ theme }) => theme.components.card.borderRadius};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  color-scheme: ${({ theme }) => theme.mode};
  font-family: ${({ theme }) => theme.typography.fontFamily};
  box-shadow: ${({ theme }) => theme.components.card.boxShadow};
  overflow: auto;
  overscroll-behavior: contain;

  &::backdrop {
    background: ${BACKDROP_COLOR};
  }
`;

export const DialogHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;

  h2 {
    flex: 1;
    min-width: 0;
    color: ${({ theme }) => theme.colors.primary};
    font-size: ${({ theme }) => theme.typography.fontSize.medium};
    overflow-wrap: anywhere;
  }
`;

export const CloseButton = styled.button`
  flex: none;
  min-width: ${TOUCH_TARGET_SIZE};
  min-height: ${TOUCH_TARGET_SIZE};
  color: inherit;
  font-size: 1.5rem;
  border-radius: ${({ theme }) => theme.components.select.borderRadius};

  &:hover,
  &:focus-visible {
    color: ${({ theme }) => theme.colors.primary};
    outline: 2px solid ${({ theme }) => theme.colors.primary};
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
