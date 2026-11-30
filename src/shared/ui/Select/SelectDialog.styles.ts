import styled from 'styled-components';

export const Dialog = styled.dialog`
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(440px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: 16px;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  box-shadow: 0 20px 70px rgb(0 0 0 / 45%);
  overflow: auto;
  overscroll-behavior: contain;

  &::backdrop {
    background: rgb(0 0 0 / 70%);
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
    font-size: 1.1rem;
    overflow-wrap: anywhere;
  }
`;

export const CloseButton = styled.button`
  flex: none;
  min-width: 44px;
  min-height: 44px;
  color: inherit;
  font-size: 1.5rem;
  border-radius: 8px;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
  }
`;

export const OptionList = styled.div`
  display: grid;
  gap: 8px;
`;

export const OptionButton = styled.button`
  width: 100%;
  min-height: 44px;
  padding: 12px;
  text-align: left;
  overflow-wrap: anywhere;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: 8px;
  color: inherit;
  font-size: 1rem;
  background: ${({ theme }) => theme.colors.cardBackground};

  &[aria-pressed='true'], &:hover, &:focus-visible {
    border-color: ${({ theme }) => theme.colors.primary};
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: -2px;
  }
`;
