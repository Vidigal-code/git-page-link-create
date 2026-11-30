import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

const INLINE_IMAGE_PATTERN = /^data:image\/(?:png|jpeg|gif|webp|avif|bmp);base64,[a-z\d+/=\s]+$/i;

export function sanitizeDocumentHtml(html: string): string {
    return sanitizeHtml(html, {
        allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
        allowedAttributes: {
            ...sanitizeHtml.defaults.allowedAttributes,
            img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
        },
        allowedSchemes: ['http', 'https', 'mailto', 'tel'],
        allowedSchemesByTag: { img: ['http', 'https', 'data'] },
        exclusiveFilter: ({ tag, attribs }) => {
            const source = (attribs.src ?? '').replace(/[\u0000-\u0020\u007f]/g, '');
            return tag === 'img'
                && source.toLowerCase().startsWith('data:')
                && !INLINE_IMAGE_PATTERN.test(source);
        },
    });
}

export function renderMarkdown(markdown: string): string {
    return sanitizeDocumentHtml(marked.parse(markdown, { async: false }));
}
