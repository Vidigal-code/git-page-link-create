import React, { useMemo } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import type { ContentType } from '@/entities/content/model/types';
import { renderMarkdown } from '@/shared/lib/contentHtml';
import { getMimeType } from '@/shared/lib/download';
import { prepareHtmlForIframe } from '@/shared/lib/html';
import { DataTableContent } from '@/shared/ui/DataTableContent';
import { MarkdownPreview, PreviewContent, PreviewFrame, TablePreview } from '@/shared/styles/pages/create.styles';
import { useObjectUrl } from '../model/useObjectUrl';
import { MediaPreview } from './MediaPreview';

interface ContentPreviewProps {
    content: string | Uint8Array;
    type: ContentType;
    convertedHtml: string | null;
    converting: boolean;
}

type TableCell = string | number | null;

function SpreadsheetPreview({ content, type }: Readonly<Pick<ContentPreviewProps, 'content' | 'type'>>): React.JSX.Element {
    try {
        let rows: TableCell[][] = [];
        if (type === 'csv') {
            const text = typeof content === 'string' ? content : new TextDecoder().decode(content);
            rows = Papa.parse<TableCell[]>(text).data;
        } else if (content instanceof Uint8Array) {
            const workbook = XLSX.read(content, { type: 'array' });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            rows = XLSX.utils.sheet_to_json<TableCell[]>(sheet, { header: 1 });
        }
        if (!rows.length) return <p>No data</p>;
        return <PreviewContent><TablePreview><DataTableContent data={rows} /></TablePreview></PreviewContent>;
    } catch {
        return <p>Error parsing data</p>;
    }
}

function DocumentPreview({ convertedHtml, converting }: Readonly<Pick<ContentPreviewProps, 'convertedHtml' | 'converting'>>): React.JSX.Element {
    if (converting) return <p>Converting document...</p>;
    if (!convertedHtml) return <p>Binary file loaded (DOCX) - Support for direct preview coming from hash recovery.</p>;
    return <div style={{ background: '#fff', color: '#333', padding: '20px', borderRadius: '8px', maxHeight: '600px', overflowY: 'auto' }} dangerouslySetInnerHTML={{ __html: convertedHtml }} />;
}

function BinaryPreview({ content, type }: { readonly content: Uint8Array; readonly type: ContentType }): React.JSX.Element | null {
    const blob = useMemo(() => new Blob([new Uint8Array(content).buffer], { type: getMimeType(type) }), [content, type]);
    const source = useObjectUrl(blob);
    if (!source) return null;
    if (type === 'image') return <img src={source} alt="Preview" style={{ maxWidth: '100%', borderRadius: '8px' }} />;
    if (type === 'pdf') return <PreviewFrame src={source} title="PDF Preview" style={{ height: '600px' }} />;
    if (type === 'video' || type === 'audio') return <MediaPreview key={source} source={source} type={type} />;
    return null;
}

export function ContentPreview({ content, type, convertedHtml, converting }: Readonly<ContentPreviewProps>): React.JSX.Element | null {
    if (content.length === 0) return null;
    if (type === 'csv' || type === 'xlsx' || type === 'xls') return <SpreadsheetPreview content={content} type={type} />;
    if (type === 'docx') return <DocumentPreview convertedHtml={convertedHtml} converting={converting} />;
    if (['pdf', 'image', 'video', 'audio'].includes(type) && content instanceof Uint8Array) return <BinaryPreview content={content} type={type} />;

    const text = typeof content === 'string' ? content : new TextDecoder().decode(content);
    switch (type) {
        case 'html':
            return <PreviewFrame srcDoc={prepareHtmlForIframe(text)} sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" title="Live Preview" />;
        case 'md':
            return <MarkdownPreview dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }} />;
        case 'txt':
            return <div style={{ maxHeight: '70vh', overflowY: 'auto', overflowX: 'hidden', paddingRight: 8 }}>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', wordBreak: 'break-word', maxWidth: '100%', fontFamily: 'monospace', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>{text}</pre>
            </div>;
        default:
            return <p>Binary file loaded ({type.toUpperCase()}) - Use Download Original or view in the dedicated renderer after generating the link.</p>;
    }
}
