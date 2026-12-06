import styled, { css } from 'styled-components';
import { TOUCH_TARGET_SIZE } from '@/shared/styles/formControl';

/** Space kept between a modal dialog and the edges of the viewport. */
export const VIEWPORT_GUTTER = '32px';
export const BACKDROP_COLOR = 'rgb(0 0 0 / 70%)';

/** Theme-driven surface shared by every modal dialog. */
export const dialogSurfaceStyles = css`
  position: fixed;
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: ${({ theme }) => theme.components.card.borderRadius};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  color-scheme: ${({ theme }) => theme.mode};
  font-family: ${({ theme }) => theme.typography.fontFamily};
  box-shadow: ${({ theme }) => theme.components.card.boxShadow};
  overscroll-behavior: contain;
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
