import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useContentHash } from '@/features/render/model/useContentHash';
import { resolveMediaContent } from '@/features/render/lib/mediaContent';
import { Card } from '@/shared/ui/Card';
import { Button, LinkButton } from '@/shared/ui/Button';
import { useI18n } from '@/shared/lib/i18n';
import { decodeImageDataUrl, getImageFileName } from '@/shared/lib/image';
import {
    RenderContainer,
    ErrorContainer,
    ErrorTitle,
    ErrorDescription,
    ButtonGroup,
} from '@/shared/styles/pages/render.styles';
import { ImageWrapper, RenderedImage } from '@/shared/styles/pages/render-image.styles';

export default function RenderImage() {
    const router = useRouter();
    const fragmentData = useContentHash();
    const { t } = useI18n();
    const { data, source } = router.query;

    const [imageDataUrl, setImageDataUrl] = useState('');
    const [imageBytes, setImageBytes] = useState<Uint8Array | null>(null);
    const [imageExtension, setImageExtension] = useState('png');
    const [imageMimeType, setImageMimeType] = useState('image/png');
    const [imageSourceUrl, setImageSourceUrl] = useState('');
    const [imageBlobUrl, setImageBlobUrl] = useState('');
    const [error, setError] = useState(false);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        if (!router.isReady) return;

        const sourceUrl = typeof source === 'string' ? source : '';
        if (sourceUrl) {
            const extension = sourceUrl.split('?')[0].split('.').pop() || 'png';
            setImageSourceUrl(sourceUrl);
            setImageExtension(extension);
            setImageDataUrl('');
            setError(false);
            setIsReady(true);
            return;
        }

        setImageSourceUrl('');
        const payload = typeof data === 'string' ? data : fragmentData;

        if (!payload) {
            setError(true);
            setIsReady(true);
            return;
        }

        try {
            const decoded = decodeImageDataUrl(payload);
            const media = resolveMediaContent(decoded);
            setImageDataUrl(media.dataUrl);
            setImageBytes(media.bytes);
            setImageExtension(decoded.extension);
            setImageMimeType(decoded.mimeType || 'image/png');
            setError(false);
        } catch {
            setError(true);
        } finally {
            setIsReady(true);
        }
    }, [data, source, fragmentData, router.isReady]);

    // Note: we convert legacy huge `data:` payloads to bytes in the main decode effect above,
    // to avoid even a single render with an oversized `src=...`.

    useEffect(() => {
        if (!imageBytes || typeof window === 'undefined') {
            setImageBlobUrl('');
            return;
        }
        try {
            const blob = new Blob([imageBytes.slice().buffer as ArrayBuffer], { type: imageMimeType || 'image/png' });
            const url = URL.createObjectURL(blob);
            setImageBlobUrl(url);
            return () => URL.revokeObjectURL(url);
        } catch {
            setImageBlobUrl('');
        }
    }, [imageBytes, imageMimeType]);

    const handleDownload = () => {
        if (imageSourceUrl) {
            const link = document.createElement('a');
            link.href = imageSourceUrl;
            link.download = getImageFileName(imageExtension);
            link.click();
            return;
        }

        if (imageBytes) {
            const blob = new Blob([imageBytes.slice().buffer as ArrayBuffer], { type: imageMimeType || 'image/png' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = getImageFileName(imageExtension);
            link.click();
            URL.revokeObjectURL(url);
            return;
        }

        if (!imageDataUrl) return;
        const link = document.createElement('a');
        link.href = imageDataUrl;
        link.download = getImageFileName(imageExtension);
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
                    <title>{t('renderImage.title')} - {t('common.appName')}</title>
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

    return (
        <>
            <Head>
                <title>{t('renderImage.title')} - {t('common.appName')}</title>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <RenderContainer>
                <Card title={t('renderImage.title')}>
                    <ButtonGroup>
                        <Button onClick={handleDownload} disabled={!imageSourceUrl && !imageBlobUrl && !imageDataUrl && !imageBytes}>
                            {t('renderImage.download')}
                        </Button>
                    </ButtonGroup>
                </Card>

                <Card>
                    <ImageWrapper>
                        {imageSourceUrl || imageBlobUrl || imageDataUrl ? (
                            <RenderedImage src={imageSourceUrl || imageBlobUrl || imageDataUrl} alt={t('renderImage.title')} />
                        ) : (
                            <p>{t('render.error')}</p>
                        )}
                    </ImageWrapper>
                </Card>
            </RenderContainer>
        </>
    );
}