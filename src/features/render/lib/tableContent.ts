import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import type { TableValue } from '@/entities/content/lib/table';

export function readTableContent(content: string | Uint8Array, type: 'csv' | 'xlsx' | 'xls'): TableValue[][] {
    if (type === 'csv') {
        const text = typeof content === 'string' ? content : new TextDecoder().decode(content);
        return Papa.parse<TableValue[]>(text).data;
    }

    const workbook = XLSX.read(content, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    return XLSX.utils.sheet_to_json<TableValue[]>(sheet, { header: 1 });
}
