export type RecoveryInfo = {
    type: string;
    data: string | Uint8Array;
    isCompressed: boolean;
    mimeType?: string;
};

type ParseRecoveryInputOptions = {
    /**
     * If the input doesn't include a `type-` prefix, we can optionally assume a type.
     * Useful when the user only has the compressed payload (e.g. `H4sIA...`).
     */
    assumedType?: string;
};

import { decodePlatformType } from '@/shared/lib/shorturl/typeCodes';
import { decodeAudioDataUrl } from '@/shared/lib/audio';
import { decodeImageDataUrl } from '@/shared/lib/image';
import { decodePdfDataUrl } from '@/shared/lib/pdf';
import { decodeVideoDataUrl } from '@/shared/lib/video';
import { decompressBytes } from '@/shared/lib/compression';
import { base64ToUint8Array } from '@/shared/lib/base64';

const SUPPORTED_PREFIX_TYPES = new Set([
    'html',
    'md',
    'csv',
    'txt',
    'xlsx',
    'xls',
    'docx',
    'pptx',
    'doc',
    'ppt',
    'pdf',
    'image',
    'video',
    'audio',
    'chat',
    // 1-char type codes (shortest links)
    'h',
    'm',
    'c',
    't',
    'x',
    'l',
    'd',
    'p',
    'D',
    'P',
    'f',
    'i',
    'v',
    'a',
    'k',
]);

function stripAllWhitespace(value: string): string {
    return value.replace(/\s+/g, '');
}

function isSupportedPrefixType(value: string): boolean {
    return SUPPORTED_PREFIX_TYPES.has(value);
}

function looksLikeGzipBase64(value: string): boolean {
    const v = stripAllWhitespace(value.trim());
    // Common gzip+base64 prefix for compressed payloads (1F 8B => "H4sI")
    // We accept both standard and URL-safe base64 chars.
    if (!/^H4sI[a-zA-Z0-9\-_+/=]+$/.test(v)) return false;
    // Avoid tiny false positives
    return v.length >= 16;
}

function inferTypeFromInput(value: string): string {
    const v = (value || '').toLowerCase();
    // Infer from full URLs (recommended when payload doesn't include a `type-` prefix)
    if (v.includes('/render/pdf')) return 'pdf';
    if (v.includes('/render/image')) return 'image';
    if (v.includes('/render/video')) return 'video';
    if (v.includes('/render/audio')) return 'audio';
    if (v.includes('/render/office')) return 'office';
    // Source-render links include `type=...`
    const m = /[?&]type=(html|md|csv|txt|xlsx|xls|docx|pptx|doc|ppt|pdf|image|video|audio)\b/i.exec(v);
    if (m?.[1]) return m[1].toLowerCase();
    return '';
}

function extractDataParam(value: string, marker: '#data=' | '?data=' | '#d=' | '?d='): string {
    const idx = value.indexOf(marker);
    if (idx === -1) return value;
    let extracted = value.slice(idx + marker.length);
    // Stop at next query param or fragment marker
    const ampIndex = extracted.indexOf('&');
    if (ampIndex !== -1) extracted = extracted.slice(0, ampIndex);
    const hashIndex = extracted.indexOf('#');
    if (hashIndex !== -1) extracted = extracted.slice(0, hashIndex);
    return extracted;
}

function extractDataFromUrlOrSelf(value: string): string {
    const cleaned = value.trim();
    if (cleaned.includes('#d=')) return extractDataParam(cleaned, '#d=');
    if (cleaned.includes('#data=')) return extractDataParam(cleaned, '#data=');
    if (cleaned.includes('?d=')) return extractDataParam(cleaned, '?d=');
    if (cleaned.includes('?data=')) return extractDataParam(cleaned, '?data=');
    return cleaned;
}

const MIME_TYPES: Readonly<Record<string, string>> = {
    'application/pdf': 'pdf',
    'video/mp4': 'video',
    'video/webm': 'video',
    'video/x-matroska': 'video',
    'audio/mpeg': 'audio',
    'audio/mp3': 'audio',
    'audio/wav': 'audio',
    'audio/ogg': 'audio',
    'image/png': 'image',
    'image/jpeg': 'image',
    'image/jpg': 'image',
    'image/gif': 'image',
    'image/svg+xml': 'image',
    'text/html': 'html',
    'text/markdown': 'md',
    'text/csv': 'csv',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'application/vnd.ms-excel': 'xlsx',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
    'application/vnd.ms-powerpoint': 'pptx',
    'text/plain': 'txt',
};

interface CompactMedia {
    bytes?: Uint8Array;
    mimeType?: string;
}

const COMPACT_DECODERS: Readonly<Record<string, { decode: (value: string) => CompactMedia; mimeType: string }>> = {
    pdf: { decode: decodePdfDataUrl, mimeType: 'application/pdf' },
    image: { decode: decodeImageDataUrl, mimeType: 'image/png' },
    video: { decode: decodeVideoDataUrl, mimeType: 'video/mp4' },
    audio: { decode: decodeAudioDataUrl, mimeType: 'audio/mpeg' },
};

const BINARY_SIGNATURES = [
    { signature: [0x25, 0x50, 0x44, 0x46, 0x2d], offset: 0, type: 'pdf', mimeType: 'application/pdf' },
    { signature: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], offset: 0, type: 'image', mimeType: 'image/png' },
    { signature: [0xff, 0xd8, 0xff], offset: 0, type: 'image', mimeType: 'image/jpeg' },
    { signature: [0x47, 0x49, 0x46, 0x38, 0x37, 0x61], offset: 0, type: 'image', mimeType: 'image/gif' },
    { signature: [0x47, 0x49, 0x46, 0x38, 0x39, 0x61], offset: 0, type: 'image', mimeType: 'image/gif' },
    { signature: [0x66, 0x74, 0x79, 0x70], offset: 4, type: 'video', mimeType: 'video/mp4' },
    { signature: [0x1a, 0x45, 0xdf, 0xa3], offset: 0, type: 'video', mimeType: 'video/webm' },
    { signature: [0x4f, 0x67, 0x67, 0x53], offset: 0, type: 'audio', mimeType: 'audio/ogg' },
    { signature: [0x52, 0x49, 0x46, 0x46, null, null, null, null, 0x57, 0x41, 0x56, 0x45], offset: 0, type: 'audio', mimeType: 'audio/wav' },
    { signature: [0x50, 0x4b, 0x03, 0x04], offset: 0, type: 'xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
] as const;

const TEXT_MIME_TYPES: Readonly<Record<string, string>> = {
    html: 'text/html', md: 'text/markdown', csv: 'text/csv', txt: 'text/plain',
};
const MIN_COMPACT_PAYLOAD_LENGTH = 8;

function toCompactPayload(payload: string): string {
    const trimmed = payload.trim();
    if (trimmed.startsWith('b-')) return trimmed;
    if (/^[a-zA-Z0-9\-_]+$/.test(trimmed) && trimmed.length >= MIN_COMPACT_PAYLOAD_LENGTH) return `b-${trimmed}`;
    return '';
}

function tryDecodeCompactMedia(payload: string, type: string): RecoveryInfo | null {
    const decoder = COMPACT_DECODERS[type];
    if (!decoder) return null;
    const candidate = toCompactPayload(payload);
    if (!candidate) return null;
    try {
        const decoded = decoder.decode(candidate);
        if (!decoded.bytes) return null;
        return { type, data: decoded.bytes, mimeType: decoded.mimeType || decoder.mimeType, isCompressed: false };
    } catch {
        return null;
    }
}

function decodeUrlEncoding(value: string): string {
    try {
        return value.includes('%') ? decodeURIComponent(value) : value;
    } catch {
        // A legacy raw payload may include a literal percent sign rather than URL encoding.
        return value;
    }
}

function parseDataUrl(value: string): RecoveryInfo | null {
    const match = /^data:([a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+);base64,(.*)$/.exec(value);
    if (!match) return null;
    const mimeType = match[1];
    const type = MIME_TYPES[mimeType] || (mimeType.startsWith('image/') ? 'image' : 'txt');
    try {
        return { type, data: base64ToUint8Array(match[2]), isCompressed: false, mimeType };
    } catch {
        return null;
    }
}

export function parseRecoveryHash(hash: string): RecoveryInfo | null {
    const value = decodeUrlEncoding(extractDataFromUrlOrSelf(hash));
    if (value.startsWith('data:')) return parseDataUrl(value);
    const separator = value.indexOf('-');
    if (separator === -1) return null;
    const prefix = value.slice(0, separator).trim();
    if (!isSupportedPrefixType(prefix)) return null;
    return { type: decodePlatformType(prefix), data: stripAllWhitespace(value.slice(separator + 1)), isCompressed: true };
}

function containsMarkdownLink(text: string): boolean {
    let opening = -1;
    for (let position = 0; position < text.length; position += 1) {
        const character = text[position];
        if (character === '[' && opening === -1) opening = position;
        if (character !== ']') continue;
        if (opening !== -1 && position > opening + 1 && text[position + 1] === '(') {
            const closing = text.indexOf(')', position + 2);
            if (closing > position + 2) return true;
            if (closing === -1) return false;
        }
        opening = -1;
    }
    return false;
}

function inferTextType(text: string): string {
    if (/<\s*(!doctype|html|head|body)\b/i.test(text)) return 'html';
    const hasHeading = text.split('\n').some((line) => /^\s*#{1,6}\s+\S/.test(line));
    if (hasHeading || containsMarkdownLink(text)) return 'md';
    if (text.includes(',') && text.includes('\n')) return 'csv';
    return 'txt';
}

function parseRawCompressedContent(raw: string): RecoveryInfo | null {
    try {
        const bytes = decompressBytes(raw);
        const binary = BINARY_SIGNATURES.find((entry) => bytes.length >= entry.offset + entry.signature.length
            && entry.signature.every((byte, index) => byte === null || bytes[entry.offset + index] === byte));
        if (binary) return { type: binary.type, data: bytes, isCompressed: false, mimeType: binary.mimeType };
        const text = new TextDecoder().decode(bytes);
        const type = inferTextType(text);
        return { type, data: text, isCompressed: false, mimeType: TEXT_MIME_TYPES[type] };
    } catch {
        return null;
    }
}

export function parseRecoveryInput(input: string, options: ParseRecoveryInputOptions = {}): RecoveryInfo | null {
    const parsed = parseRecoveryHash(input);
    if (parsed) return parsed;
    const inferredType = options.assumedType?.trim() || inferTypeFromInput(input);
    const assumedType = inferredType ? decodePlatformType(inferredType) : undefined;
    if (assumedType) {
        const compact = tryDecodeCompactMedia(extractDataFromUrlOrSelf(input), assumedType);
        if (compact) return compact;
    }
    if (!looksLikeGzipBase64(input)) return null;
    const raw = stripAllWhitespace(input.trim());
    if (assumedType) return { type: assumedType, data: raw, isCompressed: true };
    return parseRawCompressedContent(raw);
}
