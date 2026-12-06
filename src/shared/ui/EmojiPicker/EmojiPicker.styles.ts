import styled from 'styled-components';
import { EmojiPicker } from 'frimousse';
import { COMPACT_VIEWPORT, TOUCH_TARGET_SIZE } from '@/shared/styles/formControl';
import { EMOJI_POPOVER_SIZE } from './layout';
import { BACKDROP_COLOR, dialogSurfaceStyles, VIEWPORT_GUTTER } from '@/shared/ui/Dialog/Dialog.styles';

const MODAL_MAX_HEIGHT = '640px';
const EMOJI_FONT_SIZE = '1.5rem';

/**
 * Floating panel beside its trigger on wide screens; a centered modal that takes the
 * available width on compact, touch-first viewports.
 */
export const Dialog = styled.dialog`
  ${dialogSurfaceStyles}
  top: var(--emoji-picker-top, ${VIEWPORT_GUTTER});
  left: var(--emoji-picker-left, ${VIEWPORT_GUTTER});
  margin: 0;
  width: min(${EMOJI_POPOVER_SIZE.width}px, calc(100vw - ${VIEWPORT_GUTTER}));
  height: min(var(--emoji-picker-height, ${EMOJI_POPOVER_SIZE.height}px), calc(100dvh - ${VIEWPORT_GUTTER}));
  padding: 12px;
  overflow: hidden;

  &[open] {
    display: flex;
    flex-direction: column;
  }

  &::backdrop {
    background: transparent;
  }

  @media (max-width: ${COMPACT_VIEWPORT}) {
    inset: 0;
    margin: auto;
    width: calc(100vw - ${VIEWPORT_GUTTER});
    height: min(${MODAL_MAX_HEIGHT}, calc(100dvh - ${VIEWPORT_GUTTER}));

    &::backdrop {
      background: ${BACKDROP_COLOR};
    }
  }
`;

export const Picker = styled(EmojiPicker.Root)`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  min-height: 0;

  [frimousse-search] {
    flex: 1;
    min-width: 0;
    min-height: ${TOUCH_TARGET_SIZE};
    padding: 8px 12px;
    border: ${({ theme }) => theme.components.select.border};
    border-radius: ${({ theme }) => theme.components.select.borderRadius};
    background: transparent;
    color: inherit;
    font-family: inherit;
    font-size: ${({ theme }) => theme.typography.fontSize.base};
    appearance: none;

    &::placeholder {
      color: ${({ theme }) => theme.colors.textSecondary};
      opacity: 0.6;
    }

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.components.select.focusBorderColor};
    }
  }

  [frimousse-skin-tone-selector] {
    flex: none;
    min-width: ${TOUCH_TARGET_SIZE};
    min-height: ${TOUCH_TARGET_SIZE};
    border: 1px solid ${({ theme }) => theme.colors.cardBorder};
    border-radius: ${({ theme }) => theme.components.select.borderRadius};
    font-family: var(--frimousse-emoji-font);
    font-size: ${EMOJI_FONT_SIZE};
    cursor: pointer;

    &:hover,
    &:focus-visible {
      border-color: ${({ theme }) => theme.colors.primary};
      outline: 2px solid ${({ theme }) => theme.colors.primary};
      outline-offset: -2px;
    }
  }

  [frimousse-viewport] {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    outline: none;
  }

  [frimousse-loading],
  [frimousse-empty] {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    color: ${({ theme }) => theme.colors.textSecondary};
    font-size: ${({ theme }) => theme.typography.fontSize.base};
    text-align: center;
  }

  [frimousse-list] {
    user-select: none;
  }

  [frimousse-category-header] {
    padding: 8px 4px 4px;
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.textSecondary};
    font-size: ${({ theme }) => theme.typography.fontSize.small};
    font-weight: 600;
  }

  [frimousse-row] {
    display: flex;
  }

  [frimousse-emoji] {
    flex: 0 0 calc(100% / var(--frimousse-list-columns));
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1;
    padding: 0;
    border-radius: 8px;
    font-size: ${EMOJI_FONT_SIZE};
    line-height: 1;
    cursor: pointer;

    &[data-active] {
      background: ${({ theme }) => `${theme.colors.primary}33`};
      outline: 2px solid ${({ theme }) => theme.colors.primary};
      outline-offset: -2px;
    }
  }
`;

export const SearchRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;
