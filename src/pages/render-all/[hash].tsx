import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { renderMarkdown } from '@/shared/lib/contentHtml';
import { useI18n } from '@/shared/lib/i18n';
import { decompress } from '@/shared/lib/compression';
import { Button, LinkButton } from '@/shared/ui/Button';
import { decodePlatformType } from '@/shared/lib/shorturl/typeCodes';
import { prepareHtmlForIframe } from '@/shared/lib/html';
import { useContentHash } from '@/features/render/model/useContentHash';
import { DataTableContent } from '@/shared/ui/DataTableContent';
import { readTableContent } from '@/features/render/lib/tableContent';
import type { TableValue } from '@/entities/content/lib/table';
import {
    PageWrapper,
    StyledCard,
    ScrollableContent,
    PlainMarkdownWrapper,
    TableScrollWrapper,
    StyledTable,
    FullScreenIframe,
    LoadingContainer,
    ErrorContainer,
    ErrorTitle,
    ErrorDescription,
} from '@/shared/styles/pages/render-all.styles';

function decompressCompatibleText(content: string): string {
    try {
        return decompress(content);
    } catch {
        // Legacy fullscreen links can contain uncompressed text.
        return content;
    }
}

export default function RenderAll() {
    const router = useRouter();
    const { hash, data, d } = router.query;
    const fragmentData = useContentHash();
    const { t } = useI18n();

    const [content, setContent] = useState<string | Uint8Array>('');
    const [contentType, setContentType] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);
    const [htmlDoc, setHtmlDoc] = useState('');

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (contentType !== 'html') {
            setHtmlDoc('');
            return;
        }

        const strContent = typeof content === 'string' ? content : new TextDecoder().decode(content);
        const safeHtml = prepareHtmlForIframe(strContent);
        setHtmlDoc(safeHtml);
    }, [content, contentType]);

    useEffect(() => {
        if (!router.isReady) return;
        setError(false);
        setIsLoading(true);

        const resolvedHash = [hash, d, data]
            .find((value): value is string => typeof value === 'string') ?? fragmentData;

        if (!resolvedHash) {
            setError(true);
            setIsLoading(false);
            return;
        }

        const separatorIndex = resolvedHash.indexOf('-');

        if (separatorIndex === -1) {
            setError(true);
            setIsLoading(false);
            return;
        }

        try {
            const rawType = resolvedHash.substring(0, separatorIndex);
            const type = decodePlatformType(rawType);
            const compressedContent = resolvedHash.substring(separatorIndex + 1);

            // Redirect to specialized renderers if applicable
            const specializedRedirects: Record<string, string> = {
                'pdf': '/render/pdf',
                'image': '/render/image',
                'video': '/render/video',
                'audio': '/render/audio',
                'docx': '/render/office',
                'pptx': '/render/office',
                'doc': '/render/office',
                'xls': '/render/office',
                'xlsx': '/render/office',
            };

            if (specializedRedirects[type]) {
                const targetPath = specializedRedirects[type];
                const query = window.location.search;
                const isFullscreen = query.includes('fullscreen=1') || query.includes('fullscreen=true');
                const separator = query ? '&' : '?';
                const finalQuery = isFullscreen ? query : `${query}${separator}fullscreen=1`;
                const hash = window.location.hash;
                router.replace(`${targetPath}${finalQuery}${hash}`);
                return;
            }

            setContent(decompressCompatibleText(compressedContent));
            setContentType(type);
            setIsLoading(false);
        } catch {
            setError(true);
            setIsLoading(false);
        }
    }, [hash, data, d, fragmentData, router]);

    if (isLoading) return <LoadingContainer>{t('create.processing')}</LoadingContainer>; // reusing processing string or similar

    if (error) {
        return (
            <ErrorContainer>
                <Head>
                    <title>{t('render.notFound')} - {t('common.appName')}</title>
                    <meta name="robots" content="noindex, nofollow" />
                </Head>
                <ErrorTitle>{t('notFound.title')}</ErrorTitle>
                <ErrorDescription>{t('notFound.description')}</ErrorDescription>
                <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                    <Button onClick={() => window.history.back()} variant="secondary">
                        {t('notFound.goBack')}
                    </Button>
                    <LinkButton href="/">{t('notFound.backHome')}</LinkButton>
                </div>
            </ErrorContainer>
        );
    }

    if (contentType === 'html') {
        return (
            <>
                <Head>
                    <title>Rendered HTML</title>
                </Head>
                <FullScreenIframe
                    srcDoc={htmlDoc || undefined}
                    sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation allow-modals allow-downloads"
                    title="Rendered Content"
                />
            </>
        );
    }

    if (contentType === 'md') {
        const strContent = typeof content === 'string' ? content : new TextDecoder().decode(content);
        const htmlContent = renderMarkdown(strContent);
        return (
            <PageWrapper>
                <Head>
                    <title>Rendered Markdown</title>
                </Head>
                <StyledCard>
                    <ScrollableContent>
                        <PlainMarkdownWrapper dangerouslySetInnerHTML={{ __html: htmlContent }} />
                    </ScrollableContent>
                </StyledCard>
            </PageWrapper>
        );
    }

    if (contentType === 'txt') {
        const strContent = typeof content === 'string' ? content : new TextDecoder().decode(content);
        return (
            <PageWrapper>
                <Head>
                    <title>Rendered Text</title>
                </Head>
                <StyledCard>
                    <ScrollableContent>
                        <pre style={{
                            margin: 0,
                            padding: '16px',
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere',
                            wordBreak: 'break-all',
                            maxWidth: '100%',
                            fontFamily: 'monospace',
                            fontSize: '14px',
                            lineHeight: '1.6',
                        }}>
                            {strContent}
                        </pre>
                    </ScrollableContent>
                </StyledCard>
            </PageWrapper>
        );
    }

    if (contentType === 'csv' || contentType === 'xlsx') {
        let parsedData: TableValue[][] = [];
        try {
            parsedData = readTableContent(content, contentType);
        } catch {
            return (
                <ErrorContainer>
                    <Head>
                        <title>{t('renderError.title')} - {t('common.appName')}</title>
                    </Head>
                    <ErrorTitle>{t('renderError.title')}</ErrorTitle>
                    <ErrorDescription>{t('renderError.description')}</ErrorDescription>
                    <p style={{ marginBottom: '24px', fontStyle: 'italic', color: '#666' }}>{t('renderError.hint')}</p>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                        <Button onClick={() => window.history.back()} variant="secondary">
                            {t('notFound.goBack')}
                        </Button>
                        <LinkButton href="/">{t('notFound.backHome')}</LinkButton>
                    </div>
                </ErrorContainer>
            );
        }

        return (
            <PageWrapper>
                <Head>
                    <title>Rendered Table</title>
                </Head>
                <StyledCard>
                    <ScrollableContent>
                        <TableScrollWrapper>
                            <StyledTable>
                                <DataTableContent data={parsedData} />
                            </StyledTable>
                        </TableScrollWrapper>
                    </ScrollableContent>
                </StyledCard>
            </PageWrapper>
        );
    }

    return <ErrorContainer>Unsupported content type for this viewer.</ErrorContainer>;
}
