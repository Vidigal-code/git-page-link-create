import React from 'react';
import styled from 'styled-components';
import { Card } from '@/shared/ui/Card';

interface TemplateLivePreviewProps {
    title: string;
    html: string;
}

const Frame = styled.iframe`
  width: 100%;
  min-height: 560px;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: 14px;
  background: #fff;

  @media (max-width: 900px) {
    min-height: 480px;
  }
`;

/**
 * Template scripts drive the theme toggle and the pagers, so the preview runs them.
 * Same-origin access keeps the document in the page's own process, where it follows
 * the page's device metrics; an isolated frame ignores emulated ones and shrinks.
 * The sandbox still blocks popups, forms, downloads and top-level navigation.
 */
const PREVIEW_SANDBOX = 'allow-scripts allow-same-origin';

export const TemplateLivePreview: React.FC<TemplateLivePreviewProps> = ({ title, html }) => {
    return (
        <Card title={title}>
            <Frame srcDoc={html} sandbox={PREVIEW_SANDBOX} title={title} />
        </Card>
    );
};

