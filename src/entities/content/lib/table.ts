export type TableValue = string | number | boolean | null | undefined;

export interface TableCell {
    readonly id: string;
    readonly value: string;
}

export interface TableRow {
    readonly id: string;
    readonly cells: readonly TableCell[];
}

export interface TableModel {
    readonly headers: readonly TableCell[];
    readonly rows: readonly TableRow[];
}

function identifyOccurrences<T>(values: readonly T[], describe: (value: T) => string): { id: string; value: T }[] {
    const occurrences = new Map<string, number>();
    return values.map((value) => {
        const content = describe(value);
        const occurrence = occurrences.get(content) ?? 0;
        occurrences.set(content, occurrence + 1);
        return { id: `${content}:${occurrence}`, value };
    });
}

function displayValue(value: TableValue): string {
    return value == null ? '' : String(value);
}

export function createTableModel(data: readonly (readonly TableValue[])[]): TableModel {
    const width = data.reduce((maximum, row) => Math.max(maximum, row.length), 0);
    const labels = Array.from({ length: width }, (_, column) => displayValue(data[0]?.[column]));
    const headers = identifyOccurrences(labels, (label) => label);
    const rows = identifyOccurrences(data.slice(1), (values) => JSON.stringify(values.map(displayValue)));

    return {
        headers,
        rows: rows.map(({ id, value }) => ({
            id,
            cells: Array.from(value, (cell, column) => ({
                id: headers[column].id,
                value: displayValue(cell),
            })),
        })),
    };
}
