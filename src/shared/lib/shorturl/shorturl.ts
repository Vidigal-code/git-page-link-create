import pako from 'pako';
import { bytesToDecimalString, decimalStringToBytes } from '@/shared/lib/shorturl/base10';
import { base64ToUint8Array, normalizeUrlSafeBase64, uint8ArrayToBase64 } from '@/shared/lib/base64';
import { findBestDictionaryMatch, getDictionaryPrefixById } from '@/shared/lib/shorturl/dictionary';
import {BASE_PATH} from "@/shared/lib/basePath";


export function isValidHttpUrl(value: string): boolean {
    if (!value) return false;
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

export function getUtf8ByteLength(value: string): number {
    if (!value) return 0;
    try {
        return new TextEncoder().encode(value).length;
    } catch {
        // Fallback: best-effort estimate
        return value.length;
    }
}

export function formatBytes(bytes: number): string {
    if (!Number.isFinite(bytes)) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function extractCodeFromLocation(): string {
    if (typeof window === 'undefined') return '';

    // Prefer query param
    const params = new URLSearchParams(window.location.search);
    const code = params.get('c') || params.get('code');
    if (code) return code;

    // Fallback: hash `#c=...` / `#code=...`
    const hash = window.location.hash || '';
    if (hash.startsWith('#c=')) return hash.slice('#c='.length);
    if (hash.startsWith('#code=')) return hash.slice('#code='.length);

    // Fallback: path `/shorturl/AT...` (useful in dev/other hosts)
    const normalizedBase = BASE_PATH.startsWith('/') ? BASE_PATH : `/${BASE_PATH}`;
    const cleanBase = normalizedBase.endsWith('/') ? normalizedBase.slice(0, -1) : normalizedBase;
    let path = window.location.pathname;
    if (cleanBase && path.startsWith(cleanBase)) path = path.slice(cleanBase.length);
    if (!path.startsWith('/')) path = `/${path}`;

    const prefixes = ['/shorturl/', '/s/'];
    const prefix = prefixes.find((p) => path.startsWith(p));
    if (!prefix) return '';
    return path.slice(prefix.length).replace(/\/$/, '');
}

export function extractTokenFromUserInput(value: string): string {
    const cleaned = value.trim();
    if (!cleaned) return '';

    // Raw token
    if (/^AT[0-9a-z][0-9a-z\-_]+$/i.test(cleaned)) return cleaned;

    // Full URL containing `/shorturl/<code>` or `/s/<code>`
    const matchPath = /\/(?:shorturl|s)\/(AT[0-9a-z][0-9a-z\-_]+|[a-z0-9]{1,3}-[^?#\s]+)/i.exec(cleaned);
    if (matchPath?.[1]) return matchPath[1];

    // URL containing `?c=...` or `?code=...`
    const matchQuery = /[?&](?:c|code)=(AT[0-9a-z][0-9a-z\-_]+)/i.exec(cleaned);
    if (matchQuery?.[1]) return matchQuery[1];

    // Hash containing `#c=...` or `#code=...`
    const matchHash = /#(?:c|code)=(AT[0-9a-z][0-9a-z\-_]+)/i.exec(cleaned);
    if (matchHash?.[1]) return matchHash[1];

    return cleaned;
}


export type ShortUrlCodecOptions = {
    /**
     * If true (default), gzip is applied before encoding to reduce payload size.
     * Decoding always expects the same mode encoded in the token version.
     */
    gzip?: boolean;
    /**
     * Encoding mode:
     * - `compact` (default): shortest possible (Base64URL + gzip + dictionary)
     * - `digits`: legacy digits-only token (very long)
     */
    mode?: 'compact' | 'digits';
};

const TOKEN_PREFIX = 'AT';
const VERSION_GZIP_UTF8_DECIMAL = '1';
const VERSION_GZIP_UTF8_B64URL_DICT = '2';
const VERSION_UTF8_B64URL_DICT = '3';

// 6 digits => supports up to 999,999 bytes in the gzip payload
const LENGTH_DIGITS = 6;
const MAX_PAYLOAD_LENGTH = 999_999;

function assertHttpUrl(value: string): void {
    let parsed: URL;
    try {
        parsed = new URL(value);
    } catch {
        throw new Error('Decoded value is not a valid URL');
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Decoded URL protocol is not allowed');
    }
}

function padFixedWidthDecimal(value: number, width: number): string {
    if (!Number.isFinite(value) || value < 0) throw new Error('Invalid length');
    const s = String(Math.trunc(value));
    if (s.length > width) throw new Error('Length overflow');
    return s.padStart(width, '0');
}

function toBase64Url(base64: string): string {
    return base64.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function fromBase64Url(b64url: string): string {
    return normalizeUrlSafeBase64(b64url);
}

function decodeCompactPayload(payload: string, version: string): string {
    if (!/^[a-zA-Z0-9\-_]+$/.test(payload)) {
        throw new Error('Invalid shorturl token (bad base64url payload)');
    }
    const payloadBytes = base64ToUint8Array(fromBase64Url(payload));
    const structured = version === VERSION_GZIP_UTF8_B64URL_DICT
        ? pako.ungzip(payloadBytes)
        : payloadBytes;
    if (structured.length < 1) throw new Error('Invalid shorturl token (empty payload)');

    const dictId = structured[0];
    const remainder = new TextDecoder().decode(structured.slice(1));
    const prefix = dictId ? getDictionaryPrefixById(dictId) : '';
    const url = `${prefix}${remainder}`;
    assertHttpUrl(url);
    return url;
}

/**
 * Encodes a URL into a reversible compact Base64URL token by default.
 * Compact versions 2/3 contain dictionary-prefixed UTF-8, with/without gzip.
 * Legacy decimal versions 1/0 also include a six-digit payload length header.
 */
export function encodeShortUrlToken(originalUrl: string, options: ShortUrlCodecOptions = {}): string {
    const gzip = options.gzip ?? true;
    if (!originalUrl) throw new Error('URL is required');

    const mode = options.mode ?? 'compact';

    // Keep exact string fidelity (including `#...`) using UTF-8 bytes.
    if (mode === 'compact') {
        const match = findBestDictionaryMatch(originalUrl);
        const remainderBytes = new TextEncoder().encode(match.remainder);
        const structured = new Uint8Array(1 + remainderBytes.length);
        structured[0] = match.id;
        structured.set(remainderBytes, 1);

        const payloadBytes = gzip ? pako.gzip(structured) : structured;
        if (payloadBytes.length > MAX_PAYLOAD_LENGTH) {
            throw new Error(`URL too large to encode (payloadBytes=${payloadBytes.length})`);
        }

        const b64 = uint8ArrayToBase64(payloadBytes);
        const b64url = toBase64Url(b64);
        const version = gzip ? VERSION_GZIP_UTF8_B64URL_DICT : VERSION_UTF8_B64URL_DICT;
        return `${TOKEN_PREFIX}${version}${b64url}`;
    }

    // Legacy digits-only mode
    const utf8 = new TextEncoder().encode(originalUrl);
    const payloadBytes = gzip ? pako.gzip(utf8) : utf8;
    if (payloadBytes.length > MAX_PAYLOAD_LENGTH) {
        throw new Error(`URL too large to encode (payloadBytes=${payloadBytes.length})`);
    }

    const len = padFixedWidthDecimal(payloadBytes.length, LENGTH_DIGITS);
    const dec = bytesToDecimalString(payloadBytes);
    const version = gzip ? VERSION_GZIP_UTF8_DECIMAL : '0';
    return `${TOKEN_PREFIX}${version}${len}${dec}`;
}

/**
 * Decodes an `AT...` token back to the original URL string.
 * Throws on invalid tokens or when the decoded URL isn't http(s).
 */
export function decodeShortUrlToken(token: string): string {
    const cleaned = token.trim();
    if (cleaned.length < TOKEN_PREFIX.length + 2) {
        throw new Error('Invalid shorturl token (too short)');
    }
    if (!cleaned.toUpperCase().startsWith(TOKEN_PREFIX)) {
        throw new Error('Invalid shorturl token (missing AT prefix)');
    }

    const version = cleaned.slice(TOKEN_PREFIX.length, TOKEN_PREFIX.length + 1);
    const payload = cleaned.slice(TOKEN_PREFIX.length + 1);

    if (version === VERSION_GZIP_UTF8_B64URL_DICT || version === VERSION_UTF8_B64URL_DICT) {
        return decodeCompactPayload(payload, version);
    }

    // v0/v1: legacy digits-only
    const digits = `${version}${payload}`;
    if (!/^\d+$/.test(digits)) {
        throw new Error('Invalid shorturl token (digits only expected for legacy versions)');
    }
    const lenStr = digits.slice(1, 1 + LENGTH_DIGITS);
    const dec = digits.slice(1 + LENGTH_DIGITS);

    const expectedLength = Number(lenStr);
    if (!Number.isFinite(expectedLength) || expectedLength < 0 || expectedLength > MAX_PAYLOAD_LENGTH) {
        throw new Error('Invalid shorturl token (bad length header)');
    }

    const payloadBytes = decimalStringToBytes(dec, expectedLength);
    let utf8: Uint8Array;

    if (version === VERSION_GZIP_UTF8_DECIMAL) {
        utf8 = pako.ungzip(payloadBytes);
    } else if (version === '0') {
        utf8 = payloadBytes;
    } else {
        throw new Error('Unsupported shorturl token version');
    }

    const url = new TextDecoder().decode(utf8);
    assertHttpUrl(url);
    return url;
}

/**
 * Builds a pretty short URL path for this site:
 * `.../shorturl/AT...`
 *
 * Note: On GitHub Pages + Next export, deep paths are recovered by `404.tsx`,
 * so `/shorturl/<token>` will be redirected to `/shorturl?code=<token>` automatically.
 */
export function buildSiteShortUrl(prettySiteOrigin: string, token: string, basePath = ''): string {
    const origin = trimTrailingSlashes(prettySiteOrigin);
    const base = basePath ? `/${trimTrailingSlashes(basePath.replace(/^\/+/, ''))}` : '';
    return `${origin}${base}/shorturl/${token}`;
}

function trimTrailingSlashes(value: string): string {
    let end = value.length;
    while (end > 0 && value[end - 1] === '/') end -= 1;
    return value.slice(0, end);
}


