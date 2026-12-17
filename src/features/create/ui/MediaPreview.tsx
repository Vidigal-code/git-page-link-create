import React, { useEffect, useId, useRef, useState } from 'react';
import { useI18n, type Locale } from '@/shared/lib/i18n';
import { readCaptionFile } from '../lib/captions';
import { useObjectUrl } from '../model/useObjectUrl';
import { Button, ButtonStack } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';

interface MediaPreviewProps {
    source: string;
    type: 'audio' | 'video';
}

interface CaptionFile {
    blob: Blob;
    name: string;
}

const CAPTION_LANGUAGES: ReadonlyArray<{ value: Locale; label: string }> = [
    { value: 'en', label: 'English' },
    { value: 'pt', label: 'Português' },
    { value: 'es', label: 'Español' },
];

export function MediaPreview({ source, type }: Readonly<MediaPreviewProps>): React.JSX.Element {
    const { t, locale } = useI18n();
    const uploadId = useId();
    const [captionFile, setCaptionFile] = useState<CaptionFile | null>(null);
    const [language, setLanguage] = useState<Locale>(locale);
    const [error, setError] = useState('');
    const [activeCaption, setActiveCaption] = useState('');
    const [loadedCaptionUrl, setLoadedCaptionUrl] = useState('');
    const uploadVersion = useRef(0);
    const trackRef = useRef<HTMLTrackElement>(null);
    const captionUrl = useObjectUrl(captionFile?.blob ?? null);
    const captionLanguage = CAPTION_LANGUAGES.find((item) => item.value === language)?.label ?? language;

    useEffect(() => () => { uploadVersion.current += 1; }, []);

    useEffect(() => {
        const element = trackRef.current;
        if (!element || !captionUrl) return;

        const showActiveCues = (): void => {
            const cues = Array.from(element.track.activeCues ?? []);
            setActiveCaption(cues.map((cue) => 'text' in cue && typeof cue.text === 'string' ? cue.text : '').join('\n'));
        };
        const handleError = (): void => {
            setCaptionFile(null);
            setActiveCaption('');
            setError(t('create.captionsLoadError'));
        };
        const handleLoad = (): void => {
            if (!element.track.cues?.length) {
                handleError();
                return;
            }
            setLoadedCaptionUrl(element.src);
            showActiveCues();
        };

        element.addEventListener('load', handleLoad);
        element.addEventListener('error', handleError);
        element.addEventListener('cuechange', showActiveCues);
        element.track.mode = 'showing';
        if (element.readyState === HTMLTrackElement.LOADED) handleLoad();
        if (element.readyState === HTMLTrackElement.ERROR) handleError();

        return () => {
            element.removeEventListener('load', handleLoad);
            element.removeEventListener('error', handleError);
            element.removeEventListener('cuechange', showActiveCues);
        };
    }, [captionUrl, t]);

    const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
        const file = event.target.files?.[0];
        if (!file) return;
        event.target.value = '';
        const version = ++uploadVersion.current;
        setError('');
        try {
            const text = await readCaptionFile(file);
            if (version !== uploadVersion.current) return;
            setActiveCaption('');
            setCaptionFile({ blob: new Blob([text], { type: 'text/vtt' }), name: file.name });
        } catch {
            if (version === uploadVersion.current) setError(t('create.captionsInvalid'));
        }
    };

    const removeCaptions = (): void => {
        uploadVersion.current += 1;
        setCaptionFile(null);
        setActiveCaption('');
        setError('');
    };

    const trackProps = { ref: trackRef, src: captionUrl || undefined, srcLang: language, label: captionLanguage, default: true };

    return (
        <div>
            {type === 'video'
                ? <video src={source} controls style={{ maxWidth: '100%' }}><track key={captionUrl} kind="captions" {...trackProps} /></video>
                : <audio src={source} controls style={{ width: '100%' }}><track key={captionUrl} kind="captions" {...trackProps} /></audio>}
            {type === 'audio' && <p aria-live="polite">{activeCaption}</p>}
            <p>{captionFile && captionUrl === loadedCaptionUrl ? captionFile.name : t('create.captionsMissing')}</p>
            <Input id={uploadId} label={t('create.captionsUpload')} type="file" accept=".vtt,text/vtt" onChange={handleUpload} />
            <Select id={`${uploadId}-language`} label={t('create.captionsLanguage')} value={language}
                options={CAPTION_LANGUAGES} onChange={(value) => setLanguage(value as Locale)} />
            {captionFile && (
                <ButtonStack>
                    <Button type="button" variant="secondary" onClick={removeCaptions}>{t('create.captionsRemove')}</Button>
                </ButtonStack>
            )}
            <p>{t('create.captionsLocalOnly')}</p>
            {error && <p role="alert">{error}</p>}
        </div>
    );
}
