import styled from 'styled-components';
import { buildRichTextContentCss } from '@/shared/lib/richText/contentCss';

const EDITOR_MIN_HEIGHT = '180px';
const CONTROL_SIZE = '34px';

export const EditorField = styled.div`
  display: grid;
  gap: 8px;
`;

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  padding: 8px;
  border: 2px solid ${({ theme }) => theme.colors.secondary};
  border-bottom: 0;
  border-radius: 4px 4px 0 0;
  background: ${({ theme }) => theme.colors.cardBackground};
`;

export const ToolbarGroup = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
`;

export const ToolbarButton = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: ${CONTROL_SIZE};
  height: ${CONTROL_SIZE};
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.cardBorder)};
  background: ${({ theme, $active }) => ($active ? `${theme.colors.primary}26` : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.text)};
  cursor: pointer;
  transition: all ${({ theme }) => theme.animations.transitionDuration};

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 1px;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

export const ToolbarSelect = styled.select`
  height: ${CONTROL_SIZE};
  max-width: 170px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  background: ${({ theme }) => theme.colors.cardBackground};
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.typography.fontSize.small};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 1px;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

export const ColorInput = styled.input`
  width: ${CONTROL_SIZE};
  height: ${CONTROL_SIZE};
  padding: 2px;
  border-radius: 6px;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  background: transparent;
  cursor: pointer;

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

export const EditorSurface = styled.div`
  border: 2px solid ${({ theme }) => theme.colors.secondary};
  border-radius: 0 0 4px 4px;
  background-color: transparent;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-family: ${({ theme }) => theme.typography.fontFamily};
  transition: all ${({ theme }) => theme.animations.transitionDuration};

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.primary};
    ${({ theme }) => theme.animations.enableGlow && `
      box-shadow: 0 0 10px ${theme.colors.primary};
    `}
  }

  .ProseMirror {
    min-height: ${EDITOR_MIN_HEIGHT};
    padding: 12px 16px;
    outline: none;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  ${buildRichTextContentCss('.ProseMirror')}
`;
