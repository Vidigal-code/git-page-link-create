import type { ContentType } from '@/entities/content/model/types';
import { decompress, decompressBytes } from '@/shared/lib/compression';
import { getMimeType } from '@/shared/lib/download';
import { parseRecoveryInput, type RecoveryInfo } from '@/shared/lib/recovery';

const RECOVERY_TYPES = new Set<string>(['html', 'md', 'csv', 'xlsx', 'xls', 'docx', 'pptx', 'txt', 'pdf', 'image', 'video', 'audio']);
const BINARY_TYPES = new Set<string>(['xlsx', 'xls', 'docx', 'pptx', 'image', 'pdf', 'video', 'audio']);
const MEDIA_TYPES = new Set<string>(['pdf', 'image', 'video', 'audio']);
const EDITABLE_TYPES = new Set<string>(['html', 'md', 'csv', 'txt']);

export interface RecoveredContent {
    type: ContentType;
    data: string | Uint8Array;
    mimeType: string;
}

function decodeRecoveredData(parsed: RecoveryInfo): string | Uint8Array {
    if (!parsed.isCompressed || typeof parsed.data !== 'string') return parsed.data;
    try {
        return BINARY_TYPES.has(parsed.type) ? decompressBytes(parsed.data) : decompress(parsed.data);
    } catch {
        // Legacy type-prefixed links can contain plain content rather than gzip data.
        return parsed.data;
    }
}

export function readRecoveredContent(value: string): RecoveredContent | null {
    const parsed = parseRecoveryInput(value);
    if (!parsed || !RECOVERY_TYPES.has(parsed.type)) return null;
    const data = decodeRecoveredData(parsed);
    const recovered = { type: parsed.type as ContentType, data, mimeType: parsed.mimeType || getMimeType(parsed.type) };
    return unwrapRecoveredMedia(recovered);
}

function unwrapRecoveredMedia(recovered: RecoveredContent): RecoveredContent {
    if (typeof recovered.data !== 'string') return recovered;
    let source = recovered.data;
    if (recovered.type === 'html') {
        source = /\b(?:src|href)\s*=\s*["'](data:[^"']+)["']/i.exec(source)?.[1] ?? '';
    } else if (!MEDIA_TYPES.has(recovered.type)) {
        return recovered;
    }
    const media = parseRecoveryInput(source);
    if (!media || !MEDIA_TYPES.has(media.type) || !(media.data instanceof Uint8Array)) return recovered;
    return { type: media.type as ContentType, data: media.data, mimeType: media.mimeType || getMimeType(media.type) };
}

export function resolveEditableText(value: string, type: ContentType): string {
    if (!EDITABLE_TYPES.has(type)) return value;
    const parsed = parseRecoveryInput(value, { assumedType: type });
    if (!parsed) return value;
    const data = decodeRecoveredData(parsed);
    const decoded = typeof data === 'string' ? data : new TextDecoder().decode(data);
    if (type === 'html' && !/<\s*(!doctype|html|head|body)\b/i.test(decoded)) return value;
    return decoded;
}
