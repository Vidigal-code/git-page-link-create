import { uint8ArrayToBase64 } from '@/shared/lib/base64';

export function uint8ArrayToDataUrl(bytes: Uint8Array, mimeType: string): string {
    return `data:${mimeType};base64,${uint8ArrayToBase64(bytes)}`;
}

export async function blobUrlToDataUrl(blobUrl: string): Promise<string> {
    const res = await fetch(blobUrl);
    if (!res.ok) throw new Error('blob_fetch_failed');
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('blob_read_failed'));
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.readAsDataURL(blob);
    });
}

export async function resolveDataUrlForEncoding(value: string): Promise<string> {
    const v = (value || '').trim();
    if (!v) return '';
    if (v.startsWith('blob:')) {
        const dataUrl = await blobUrlToDataUrl(v);
        return dataUrl || '';
    }
    return v;
}

const EXTENSION_BY_MIME: Readonly<Record<string, string>> = {
    'application/pdf': '.pdf',
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/svg+xml': '.svg',
    'video/webm': '.webm',
    'video/mp4': '.mp4',
    'audio/ogg': '.ogg',
    'audio/wav': '.wav',
    'audio/mpeg': '.mp3',
    'text/html': '.html',
    'text/markdown': '.md',
    'text/csv': '.csv',
    'text/plain': '.txt',
};

export function getExtensionFromMimeType(mimeType: string): string {
    const mime = (mimeType || '').toLowerCase().trim();
    return Object.hasOwn(EXTENSION_BY_MIME, mime) ? EXTENSION_BY_MIME[mime] : '';
}
