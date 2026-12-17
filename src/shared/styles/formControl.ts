import { css } from 'styled-components';

/** Smallest comfortable touch target for interactive controls. */
export const TOUCH_TARGET_SIZE = '44px';

/** Height shared by the header controls stacked in the compact menu. */
export const COMPACT_CONTROL_HEIGHT = '50px';

/** Viewport width up to which layouts switch to their compact, touch-first form. */
export const COMPACT_VIEWPORT = '900px';

/** Media query matching the compact, touch-first viewports. */
export const COMPACT_VIEWPORT_QUERY = `(max-width: ${COMPACT_VIEWPORT})`;

/** Makes an action fill its row on compact viewports, so stacked actions share one width. */
export const compactFullWidthActionStyles = css`
  @media ${COMPACT_VIEWPORT_QUERY} {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: ${TOUCH_TARGET_SIZE};
    line-height: normal;
    text-align: center;
  }
`;

/**
 * Theme-driven appearance shared by every text-like form control
 * (inputs, text areas and native pickers such as date, time and number).
 */
export const formControlStyles = css`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  padding: 12px 16px;
  background-color: transparent;
  border: ${({ theme }) => theme.components.select.border};
  border-radius: ${({ theme }) => theme.components.select.borderRadius};
  color: ${({ theme }) => theme.colors.text};
  color-scheme: ${({ theme }) => theme.mode};
  accent-color: ${({ theme }) => theme.colors.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-family: ${({ theme }) => theme.typography.fontFamily};
  transition: all ${({ theme }) => theme.animations.transitionDuration};

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.components.select.hoverBorderColor};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.components.select.focusBorderColor};
    ${({ theme }) => theme.animations.enableGlow && `
      box-shadow: ${theme.components.select.focusGlow};
    `}
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.textSecondary};
    opacity: 0.6;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &::-webkit-calendar-picker-indicator {
    cursor: pointer;
  }

  &::file-selector-button {
    margin-right: 12px;
    padding: 6px 12px;
    border: ${({ theme }) => theme.components.select.border};
    border-radius: ${({ theme }) => theme.components.select.borderRadius};
    background-color: ${({ theme }) => theme.components.select.backgroundColor};
    color: ${({ theme }) => theme.colors.text};
    font-family: inherit;
    cursor: pointer;
  }
`;
