import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

export interface Column<T> {
  id: string
  header: string
  cell: (row: T) => React.ReactNode
  className?: string
}

interface DataTableProps<T> {
  columns: readonly Column<T>[]
  rows: readonly T[]
  getRowKey: (row: T) => string
  caption: string
}

/** Table from md up, stacked cards below. The first column is the card title. */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
}: DataTableProps<T>) {
  const [titleColumn, ...detailColumns] = columns

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <caption className="sr-only">{caption}</caption>
          <TableHeader>
            <TableRow className="border-[#E8E1D6] hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  className={cn(
                    'h-11 text-xs font-semibold tracking-wide text-[#6B6880] uppercase',
                    column.className,
                  )}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={getRowKey(row)}
                className="h-16 border-[#E8E1D6] hover:bg-[#FBF8F3]"
              >
                {columns.map((column) => (
                  <TableCell key={column.id} className={column.className}>
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <li
            key={getRowKey(row)}
            className="flex flex-col gap-3 rounded-2xl border border-[#E8E1D6] bg-[#FBF8F3]/60 p-4"
          >
            {titleColumn && <div>{titleColumn.cell(row)}</div>}
            <dl className="flex flex-col gap-2">
              {detailColumns.map((column) => (
                <div
                  key={column.id}
                  className="flex items-center justify-between gap-4 text-sm"
                >
                  <dt className="text-[#6B6880]">{column.header}</dt>
                  <dd className="min-w-0 text-right text-[#17142B]">
                    {column.cell(row)}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  )
}
