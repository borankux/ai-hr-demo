import type { ReactNode } from 'react';
import { useGsapStagger } from '@/hooks/useGsapStagger';

export interface ColumnDef<T> {
  key: keyof T & string;
  title: string;
  render?: (value: T[keyof T], record: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
}

export default function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
}: DataTableProps<T>) {
  const containerRef = useGsapStagger({
    stagger: 0.04,
    y: 10,
    duration: 0.35,
    selector: '.table-row',
  });

  return (
    <div ref={containerRef} className="w-full overflow-x-auto rounded-xl">
      <table className="w-full min-w-[600px] text-sm">
        <thead>
          <tr className="border-b border-white/10">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]"
              >
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className="table-row border-b border-white/5 hover:bg-white/5 transition-colors duration-150"
            >
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-gray-300">
                  {col.render
                    ? col.render(row[col.key], row)
                    : String(row[col.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-12 text-center text-gray-500"
              >
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
