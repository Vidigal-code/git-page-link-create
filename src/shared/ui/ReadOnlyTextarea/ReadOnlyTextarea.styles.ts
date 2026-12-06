import styled from 'styled-components';
import { formControlStyles } from '@/shared/styles/formControl';

const MAX_HEIGHT = '160px';

export const StyledReadOnlyTextarea = styled.textarea`
  ${formControlStyles}
  padding: 10px 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
  resize: vertical;
  max-height: ${MAX_HEIGHT};
  overflow-y: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
`;
