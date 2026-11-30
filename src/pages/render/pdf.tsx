import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useContentHash } from '@/features/render/model/useContentHash';
import { readMediaDataUrlBytes } from '@/features/render/lib/mediaContent';
import { Card } from '@/shared/ui/Card';
import { Button, LinkButton } from '@/shared/ui/Button';
import { useI18n } from '@/shared/lib/i18n';
import { decodePdfDataUrl, getPdfFileName } from '@/shared/lib/pdf';
import {
    RenderContainer,
    ErrorContainer,
    ErrorTitle,
    ErrorDescription,
    ButtonGroup,
} from '@/shared/styles/pages/render.styles';
import { PdfWrapper, PdfFrame, FullScreenPdfFrame } from '@/shared/styles/pages/render-pdf.styles';

export default function RenderPdf() {
    const router = useRouter();
    const fragmentData = useContentHash();
    const { t } = useI18n();
    const { data, fullscreen } = router.query;

    const [pdfDataUrl, setPdfDataUrl] = useState('');
    const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
    const [error, setError] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [pdfBlobUrl, setPdfBlobUrl] = useState('');

    const isFullscreen = fullscreen === '1' || fullscreen === 'true';

    useEffect(() => {
        if (!router.isReady) return;

        const payload = typeof data === 'string' ? data : fragmentData;

        if (!payload) {
            setError(true);
            setIsReady(true);
            return;
        }

        try {
            const decoded = decodePdfDataUrl(payload);
            setPdfDataUrl(decoded.dataUrl);
            setPdfBytes(decoded.bytes ?? null);
            setError(false);
        } catch {
            setError(true);
        } finally {
            setIsReady(true);
        }
    }, [data, fragmentData, router.isReady]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            setPdfBlobUrl('');
            return;
        }

        try {
            const bytes = pdfBytes ?? readMediaDataUrlBytes(pdfDataUrl);

            if (!bytes) {
                setPdfBlobUrl('');
                return;
            }

            const blob = new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            setPdfBlobUrl(url);
            return () => URL.revokeObjectURL(url);
        } catch {
            setPdfBlobUrl('');
        }
    }, [pdfDataUrl, pdfBytes]);

    const handleDownload = () => {
        if (pdfBytes) {
            const blob = new Blob([pdfBytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = getPdfFileName();
            link.click();
            URL.revokeObjectURL(url);
            return;
        }
        if (!pdfDataUrl) return;
        const link = document.createElement('a');
        link.href = pdfDataUrl;
        link.download = getPdfFileName();
        link.click();
    };

    if (!isReady) {
        return (
            <RenderContainer>
                <Card>
                    <p>Loading...</p>
                </Card>
            </RenderContainer>
        );
    }

    if (error) {
        return (
            <>
                <Head>
                    <title>{t('renderPdf.title')} - {t('common.appName')}</title>
                    <meta name="robots" content="noindex, nofollow" />
                </Head>

                <RenderContainer>
                    <ErrorContainer>
                        <ErrorTitle>{t('renderError.title')}</ErrorTitle>
                        <ErrorDescription>{t('renderError.description')}</ErrorDescription>
                        <p style={{ marginBottom: '24px', fontStyle: 'italic', color: '#666' }}>{t('renderError.hint')}</p>
                        <ButtonGroup style={{ justifyContent: 'center' }}>
                            <Button onClick={() => window.history.back()} variant="secondary">
                                {t('notFound.goBack')}
                            </Button>
                            <LinkButton href="/">{t('notFound.backHome')}</LinkButton>
                        </ButtonGroup>
                    </ErrorContainer>
                </RenderContainer>
            </>
        );
    }

    if (isFullscreen) {
        return (
            <>
                <Head>
                    <title>{t('renderPdf.title')} - {t('common.appName')}</title>
                    <meta name="robots" content="noindex, nofollow" />
                </Head>
                <FullScreenPdfFrame src={pdfBlobUrl || undefined} title={t('renderPdf.title')} />
            </>
        );
    }

    return (
        <>
            <Head>
                <title>{t('renderPdf.title')} - {t('common.appName')}</title>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <RenderContainer>
                <Card title={t('renderPdf.title')}>
                    <ButtonGroup>
                        <Button onClick={handleDownload} disabled={!pdfBytes && !pdfDataUrl}>
                            {t('renderPdf.download')}
                        </Button>
                    </ButtonGroup>
                </Card>

                <Card>
                    <PdfWrapper>
                        {pdfBlobUrl ? (
                            <PdfFrame src={pdfBlobUrl} title={t('renderPdf.title')} />
                        ) : (
                            <p>{t('render.error')}</p>
                        )}
                    </PdfWrapper>
                </Card>
            </RenderContainer>
        </>
    );
}