import styled from 'styled-components';
import { formControlStyles } from '@/shared/styles/formControl';

const TEXT_AREA_MIN_HEIGHT = '200px';

export const StyledInput = styled.input`
  ${formControlStyles}
`;

export const StyledTextArea = styled.textarea`
  ${formControlStyles}
  min-height: ${TEXT_AREA_MIN_HEIGHT};
  resize: vertical;
`;

export const InputLabel = styled.label`
  display: block;
  margin-bottom: 8px;
  color: ${({ theme }) => theme.colors.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-weight: 600;
`;
