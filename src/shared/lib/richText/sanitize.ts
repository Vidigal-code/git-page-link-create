import sanitizeHtml from 'sanitize-html';

const RICH_TEXT_TAGS = ['p', 'br', 'strong', 'em', 'u', 's', 'span', 'mark', 'h1', 'h2', 'h3', 'ul', 'ol', 'li'];
const COLOR_PATTERNS = [
    /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
    /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*[\d.]+\s*)?\)$/i,
];
const RICH_TEXT_STYLES: sanitizeHtml.IOptions['allowedStyles'] = {
    '*': {
        'text-align': [/^(?:left|right|center|justify)$/],
        'font-family': [/^[\w\s"',-]+$/],
        'font-size': [/^\d{1,3}px$/],
        color: COLOR_PATTERNS,
        'background-color': COLOR_PATTERNS,
    },
};
const EMPTY_PARAGRAPH = '<p></p>';
const TAG_PATTERN = /<[^<>]*>/g;
const NON_BREAKING_SPACE = /&nbsp;| /g;
const WHITESPACE_RUN = /\s+/g;
const ESCAPED_ENTITY = /&(amp|lt|gt|quot);/g;
const ENTITY_CHARACTERS: Readonly<Record<string, string>> = { amp: '&', lt: '<', gt: '>', quot: '"' };
const MARKUP_CHARACTER = /[&<>]/g;
const MARKUP_ENTITIES: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const LINE_BREAK = /\r?\n/g;

function stripTrailingEmptyParagraphs(html: string): string {
    let end = html.length;
    while (end >= EMPTY_PARAGRAPH.length && html.startsWith(EMPTY_PARAGRAPH, end - EMPTY_PARAGRAPH.length)) {
        end -= EMPTY_PARAGRAPH.length;
    }
    return html.slice(0, end);
}

/**
 * Keeps only the markup the rich text editor can produce: inline styles, headings, lists and
 * line breaks. Everything else (scripts, links, event handlers, unknown styles) is removed.
 */
export function sanitizeRichTextHtml(html: string): string {
    return stripTrailingEmptyParagraphs(sanitizeHtml(html || '', {
        allowedTags: RICH_TEXT_TAGS,
        allowedAttributes: { '*': ['style'] },
        allowedStyles: RICH_TEXT_STYLES,
        allowedSchemes: [],
    }));
}

/**
 * Reduces rich text to the words a reader sees, for places that cannot hold markup such as
 * search indexes. Block boundaries become single spaces.
 */
export function richTextToPlainText(html: string): string {
    return (html || '')
        .replace(TAG_PATTERN, ' ')
        .replace(NON_BREAKING_SPACE, ' ')
        .replace(ESCAPED_ENTITY, (_match, name: string) => ENTITY_CHARACTERS[name])
        .replace(WHITESPACE_RUN, ' ')
        .trim();
}

export function isRichTextEmpty(html: string): boolean {
    return richTextToPlainText(html) === '';
}

/** Turns plain text into the paragraph markup the editor produces, keeping its line breaks. */
export function plainTextToRichTextHtml(text: string): string {
    const escaped = (text || '').replace(MARKUP_CHARACTER, (character) => MARKUP_ENTITIES[character]);
    return `<p>${escaped.replace(LINE_BREAK, '<br />')}</p>`;
}

/** Sanitized rich text, or an empty string when nothing readable is left. */
export function normalizeRichTextHtml(html: string): string {
    const sanitized = sanitizeRichTextHtml(html);
    return isRichTextEmpty(sanitized) ? '' : sanitized;
}
