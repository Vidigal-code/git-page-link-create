import { css } from 'styled-components';

/** Smallest comfortable touch target for interactive controls. */
export const TOUCH_TARGET_SIZE = '44px';

/** Height shared by the header controls stacked in the compact menu. */
export const COMPACT_CONTROL_HEIGHT = '50px';

/** Viewport width up to which layouts switch to their compact, touch-first form. */
export const COMPACT_VIEWPORT = '900px';

/** Media query matching the compact, touch-first viewports. */
export const COMPACT_VIEWPORT_QUERY = `(max-width: ${COMPACT_VIEWPORT})`;

/** Centers the label of an action, whichever element renders it. */
export const actionLabelStyles = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: normal;
  text-align: center;
`;

/** Makes an action fill its row on compact viewports, so stacked actions share one width. */
export const compactFullWidthActionStyles = css`
  @media ${COMPACT_VIEWPORT_QUERY} {
    display: flex;
    width: 100%;
    min-height: ${TOUCH_TARGET_SIZE};
  }
`;

/** Widest a form column grows on large viewports, shared by its fields and actions. */
export const FORM_COLUMN_MAX_WIDTH = '520px';

/** Centers a block in the form column; on compact viewports it fills the row. */
export const formColumnStyles = css`
  width: 100%;
  max-width: ${FORM_COLUMN_MAX_WIDTH};
  margin-inline: auto;

  @media ${COMPACT_VIEWPORT_QUERY} {
    max-width: 100%;
  }
`;

/** Stacks actions in the centered form column, all sharing its width and minimum height. */
export const actionStackStyles = css`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 12px;
  ${formColumnStyles}

  > * {
    min-height: ${TOUCH_TARGET_SIZE};
  }
`;

/**
 * Lays actions side by side in equal-width columns that fill the row;
 * on compact viewports they stack, one per row, still sharing one width.
 */
export const actionRowStyles = css`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 12px;

  > * {
    min-height: ${TOUCH_TARGET_SIZE};
  }

  @media ${COMPACT_VIEWPORT_QUERY} {
    grid-auto-flow: row;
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
