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

function formatInlineText(value: string): string {
    const chunks: string[] = [];
    const openMarkers: OpenMarker[] = [];
    let lastIndex = 0;
    const markerPattern = /\/\*(?:(\d+)\*)?|\*\*|\*\//g;

    for (const match of value.matchAll(markerPattern)) {
        chunks.push(escapeHtml(value.slice(lastIndex, match.index)));
        const marker = match[0];
        const openMarker = openMarkers.at(-1);
        if (openMarker?.closingMarker === marker) {
            openMarkers.pop();
            chunks[openMarker.chunkIndex] = openMarker.openTag;
            chunks.push(openMarker.closeTag);
        } else {
            if (marker !== '*/') {
                openMarkers.push({ chunkIndex: chunks.length, ...getMarkerTags(marker, match[1]) });
            }
            chunks.push(escapeHtml(marker));
        }
        lastIndex = match.index + marker.length;
    }
    chunks.push(escapeHtml(value.slice(lastIndex)));
    return chunks.join('').replace(/\r\n|\r|\n/g, '<br />');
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
