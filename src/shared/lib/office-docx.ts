import mammoth from 'mammoth';
import { sanitizeDocumentHtml } from '@/shared/lib/contentHtml';

interface DocxConversionOptions {
    styleMap?: string[];
}

const DEFAULT_STYLE_MAP = [
    "p[style-name='Title'] => h1:fresh",
    "p[style-name='Heading 1'] => h2:fresh",
    "p[style-name='Heading 2'] => h3:fresh",
];

export async function convertDocxToHtml(
    arrayBuffer: ArrayBuffer,
    options: DocxConversionOptions = {}
): Promise<string> {
    const result = await mammoth.convertToHtml({ arrayBuffer }, {
        styleMap: [...DEFAULT_STYLE_MAP, ...(options.styleMap ?? [])],
    });

    return sanitizeDocumentHtml(result.value);
}
