import React, { useMemo } from 'react';
import { createTableModel, type TableValue } from '@/entities/content/lib/table';

interface DataTableContentProps {
    readonly data: readonly (readonly TableValue[])[];
}

export function DataTableContent({ data }: DataTableContentProps): React.JSX.Element {
    const { headers, rows } = useMemo(() => createTableModel(data), [data]);

    return (
        <>
            <thead>
                <tr>
                    {headers.map((header) => <th key={header.id} scope="col">{header.value}</th>)}
                </tr>
            </thead>
            <tbody>
                {rows.map((row) => (
                    <tr key={row.id}>
                        {row.cells.map((cell) => <td key={cell.id}>{cell.value}</td>)}
                    </tr>
                ))}
            </tbody>
        </>
    );
}
