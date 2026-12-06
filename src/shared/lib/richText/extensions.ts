import type { Extensions } from '@tiptap/core';
import { StarterKit } from '@tiptap/starter-kit';
import { Color, FontFamily, FontSize, TextStyle } from '@tiptap/extension-text-style';
import { Highlight } from '@tiptap/extension-highlight';
import { TextAlign } from '@tiptap/extension-text-align';

export const RICH_TEXT_HEADING_LEVELS = [1, 2, 3] as const;

/**
 * Editor features mirror what `sanitizeRichTextHtml` accepts, so every document produced here
 * survives the output sanitizer unchanged.
 */
export function createRichTextExtensions(): Extensions {
    return [
        StarterKit.configure({
            heading: { levels: [...RICH_TEXT_HEADING_LEVELS] },
            link: false,
            blockquote: false,
            code: false,
            codeBlock: false,
            horizontalRule: false,
        }),
        TextStyle,
        Color,
        FontFamily,
        FontSize,
        Highlight.configure({ multicolor: true }),
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ];
}
