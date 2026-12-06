import styled, { css } from 'styled-components';
import { COMPACT_VIEWPORT, TOUCH_TARGET_SIZE } from '@/shared/styles/formControl';

const COMPACT_HEIGHT = '34px';
const COMPACT_MAX_WIDTH = '170px';
const COMPACT_VIEWPORT_HEIGHT = '50px';
const CONTROL_PADDING_X = '16px';

export const SelectField = styled.div<{ $compact?: boolean }>`
  min-width: 0;
  max-width: ${({ $compact }) => ($compact ? COMPACT_MAX_WIDTH : '100%')};
`;

export const SelectValue = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

export const SelectIcon = styled.span`
  flex: none;
  color: ${({ theme }) => theme.components.select.iconColor};
  font-size: 0.85rem;
  line-height: 1;
`;

interface SelectTriggerProps {
  $configKey?: 'languageSelect' | 'themeSelect';
  $compact?: boolean;
}

/** Dense appearance for selects embedded in toolbars; applies at every viewport width. */
const compactSelectStyles = css`
  && {
    width: 100%;
    height: ${COMPACT_HEIGHT};
    min-height: 0;
    gap: 6px;
    padding: 0 8px;
    border-width: 1px;
    font-size: ${({ theme }) => theme.typography.fontSize.small};
    font-weight: 400;
    text-align: left;
  }
`;

export const SelectTrigger = styled.button<SelectTriggerProps>`
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 100%;
  width: ${({ theme, $configKey }) =>
    ($configKey && theme.components.headerControls?.[$configKey]?.width) || '100%'};
  
  padding: ${({ theme, $configKey }) =>
    ($configKey && theme.components.headerControls?.common.padding) || `0 ${CONTROL_PADDING_X}`};
  min-height: ${TOUCH_TARGET_SIZE};
    
  background-color: ${({ theme, $configKey }) =>
    ($configKey && theme.components.headerControls?.common.backgroundColor) || theme.components.select.backgroundColor};
    
  border: ${({ theme, $configKey }) =>
    ($configKey && theme.components.headerControls?.common.border) || theme.components.select.border};
    
  border-radius: ${({ theme, $configKey }) =>
    ($configKey && theme.components.headerControls?.common.borderRadius) || theme.components.select.borderRadius};
    
  color: ${({ theme }) => theme.colors.text};
  color-scheme: ${({ theme }) => theme.mode};
  
  font-size: ${({ theme, $configKey }) =>
    ($configKey && theme.components.headerControls?.common.fontSize) || theme.typography.fontSize.base};
    
  font-family: ${({ theme }) => theme.typography.fontFamily};
  font-weight: 600;
  cursor: pointer;
  transition: all ${({ theme }) => theme.animations.transitionDuration};
  text-align: ${({ theme }) => theme.components.select.textAlign};
  /* Height override if in header */
  ${({ theme, $configKey }) => $configKey && theme.components.headerControls?.common.height && `
      height: ${theme.components.headerControls.common.height};
      min-height: 0;
  `}
  
  &:hover {
    border-color: ${({ theme }) => theme.components.select.hoverBorderColor};
    ${({ theme }) => theme.animations.enableGlow && `
      box-shadow: ${theme.components.select.focusGlow};
    `}
  }
  
  &:focus-visible {
    outline: none;
    border-color: ${({ theme }) => theme.components.select.focusBorderColor};
    box-shadow: ${({ theme }) => theme.components.select.focusGlow};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  @media (max-width: ${COMPACT_VIEWPORT}) {
    /* Force full width on mobile/tablet to fix distinct layout */
    width: 100% !important;
    padding: 0 20px;
    font-size: ${({ theme }) => theme.typography.fontSize.medium};
    height: ${COMPACT_VIEWPORT_HEIGHT};
  }

  ${({ $compact }) => $compact && compactSelectStyles}
`;

export const SelectLabel = styled.label`
  display: block;
  margin-bottom: 8px;
  color: ${({ theme }) => theme.colors.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-weight: 600;
`;
