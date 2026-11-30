export interface RichTextFontOption {
    id: string;
    label: string;
    cssFontFamily: string;
}

export const RICH_TEXT_FONTS: RichTextFontOption[] = [
    { id: '1', label: 'Arial', cssFontFamily: 'Arial, Helvetica, sans-serif' },
    { id: '2', label: 'Verdana', cssFontFamily: 'Verdana, Geneva, sans-serif' },
    { id: '3', label: 'Tahoma', cssFontFamily: 'Tahoma, Geneva, sans-serif' },
    { id: '4', label: '"Trebuchet MS"', cssFontFamily: '"Trebuchet MS", Helvetica, sans-serif' },
    { id: '5', label: 'Georgia', cssFontFamily: 'Georgia, "Times New Roman", serif' },
    { id: '6', label: '"Times New Roman"', cssFontFamily: '"Times New Roman", Times, serif' },
    { id: '7', label: '"Courier New"', cssFontFamily: '"Courier New", Courier, monospace' },
    { id: '8', label: '"Segoe UI"', cssFontFamily: '"Segoe UI", Tahoma, Geneva, sans-serif' },
    { id: '9', label: 'Roboto', cssFontFamily: 'Roboto, Arial, sans-serif' },
    { id: '10', label: 'Poppins', cssFontFamily: 'Poppins, Arial, sans-serif' },
    { id: '11', label: 'Montserrat', cssFontFamily: 'Montserrat, Arial, sans-serif' },
    { id: '12', label: 'Inter', cssFontFamily: 'Inter, "Segoe UI", Arial, sans-serif' },
];

const FONT_IDS = new Set(RICH_TEXT_FONTS.map((font) => font.id));

function escapeHtml(value: string): string {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

interface OpenMarker {
    chunkIndex: number;
    closingMarker: string;
    openTag: string;
    closeTag: string;
}

interface InlineFormattingState {
    chunks: string[];
    openMarkers: OpenMarker[];
    lastIndex: number;
}

interface InlineMarkerToken {
    value: string;
    marker: string;
    index: number;
    compactFontId?: string;
    fontId?: string;
}

const COMPACT_FONT_BOLD_CLOSING_MARKER = '**/';

function ensureUniqueFontIds(fontIds: string[]): string[] {
    return [...new Set(fontIds)].filter((id) => FONT_IDS.has(id));
}

function getMarkerTags(marker: string, fontId: string | undefined): Pick<OpenMarker, 'openTag' | 'closeTag' | 'closingMarker'> {
    if (marker === '**') {
        return { openTag: '<strong>', closeTag: '</strong>', closingMarker: '**' };
    }
    if (fontId && !FONT_IDS.has(fontId)) {
        return { openTag: marker, closeTag: '*/', closingMarker: '*/' };
    }
    return fontId
        ? { openTag: `<span class="rt-font-${fontId}">`, closeTag: '</span>', closingMarker: '*/' }
        : { openTag: '<em>', closeTag: '</em>', closingMarker: '*/' };
}

function closeOpenMarker(state: InlineFormattingState, marker: string): boolean {
    const openMarker = state.openMarkers.at(-1);
    if (openMarker?.closingMarker !== marker) return false;

    state.openMarkers.pop();
    state.chunks[openMarker.chunkIndex] = openMarker.openTag;
    state.chunks.push(openMarker.closeTag);
    return true;
}

function openCompactFontBold(state: InlineFormattingState, token: InlineMarkerToken): void {
    const fontId = token.compactFontId;
    if (!fontId) return;

    state.openMarkers.push({
        chunkIndex: state.chunks.length,
        closingMarker: COMPACT_FONT_BOLD_CLOSING_MARKER,
        openTag: `<span class="rt-font-${fontId}">`,
        closeTag: '</span>',
    });
    state.chunks.push(escapeHtml(token.marker));
    state.openMarkers.push({
        chunkIndex: state.chunks.length,
        closingMarker: COMPACT_FONT_BOLD_CLOSING_MARKER,
        openTag: '<strong>',
        closeTag: '</strong>',
    });
    state.chunks.push('');
}

function isCompactFontBoldClose(state: InlineFormattingState, token: InlineMarkerToken): boolean {
    return token.marker === '**'
        && state.openMarkers.at(-1)?.closingMarker === COMPACT_FONT_BOLD_CLOSING_MARKER
        && token.value[token.index + token.marker.length] === '/';
}

function openRegularMarker(state: InlineFormattingState, token: InlineMarkerToken): void {
    if (token.marker === '*/') return;
    state.openMarkers.push({
        chunkIndex: state.chunks.length,
        ...getMarkerTags(token.marker, token.fontId),
    });
}

function processInlineMarker(state: InlineFormattingState, token: InlineMarkerToken): void {
    state.chunks.push(escapeHtml(token.value.slice(state.lastIndex, token.index)));
    const isCompactBoldClose = isCompactFontBoldClose(state, token);

    if (token.compactFontId) {
        openCompactFontBold(state, token);
    } else if (isCompactBoldClose) {
        closeOpenMarker(state, COMPACT_FONT_BOLD_CLOSING_MARKER);
        closeOpenMarker(state, COMPACT_FONT_BOLD_CLOSING_MARKER);
    } else if (!closeOpenMarker(state, token.marker)) {
        openRegularMarker(state, token);
        state.chunks.push(escapeHtml(token.marker));
    }

    state.lastIndex = token.index + token.marker.length + Number(isCompactBoldClose);
}

function formatInlineText(value: string): string {
    const state: InlineFormattingState = { chunks: [], openMarkers: [], lastIndex: 0 };
    const markerPattern = /\/\*(1[0-2]|[1-9])\*\*(?!\*)|\/\*(?:(\d+)\*)?|\*\*|\*\//g;

    for (const match of value.matchAll(markerPattern)) {
        processInlineMarker(state, {
            value,
            marker: match[0],
            index: match.index,
            compactFontId: match[1],
            fontId: match[2],
        });
    }

    state.chunks.push(escapeHtml(value.slice(state.lastIndex)));
    return state.chunks.join('').replace(/\r\n|\r|\n/g, '<br />');
}

export function buildRichTextFontsCss(): string {
    return RICH_TEXT_FONTS
        .map((font) => `.rt-font-${font.id}{font-family:${font.cssFontFamily}}`)
        .join('');
}

export function formatRichTextHtml(rawValue: string, selectedFontIds: string[] = []): string {
    const value = rawValue || '';
    const normalizedSelectedFonts = ensureUniqueFontIds(selectedFontIds);
    const html = formatInlineText(value);
    return normalizedSelectedFonts.length === 1
        ? `<span class="rt-font-${normalizedSelectedFonts[0]}">${html}</span>`
        : html;
}
