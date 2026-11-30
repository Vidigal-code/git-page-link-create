import { base64ToUint8Array } from '@/shared/lib/base64';

const MAX_INLINE_MEDIA_URL_LENGTH = 20_000;

export function readMediaDataUrlBytes(dataUrl: string): Uint8Array | null {
    const base64 = dataUrl.split(',')[1] ?? '';
    return base64 ? base64ToUint8Array(base64) : null;
}

export function resolveMediaContent(decoded: {
    readonly dataUrl: string;
    readonly bytes?: Uint8Array;
}): { dataUrl: string; bytes: Uint8Array | null } {
    const bytes = decoded.bytes ?? null;
    if (bytes || !decoded.dataUrl.startsWith('data:') || decoded.dataUrl.length <= MAX_INLINE_MEDIA_URL_LENGTH) {
        return { dataUrl: decoded.dataUrl, bytes };
    }

    const legacyBytes = readMediaDataUrlBytes(decoded.dataUrl);
    return legacyBytes ? { dataUrl: '', bytes: legacyBytes } : { dataUrl: decoded.dataUrl, bytes };
}
