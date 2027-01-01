import { motion } from 'motion/react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { enter } from './motion'

const MotionTableRow = motion.create(TableRow)

/** Short stagger, capped so long pages do not feel slow. */
const rowEnter = (index: number) => enter(Math.min(index, 8) * 0.03, 6)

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
  /** Makes whole rows clickable. Also give a cell a button for keyboards. */
  onRowClick?: (row: T) => void
  isSelected?: (row: T) => boolean
  /** Fades rows in as they first appear. */
  animateRows?: boolean
}

/** Table from md up, stacked cards below. The first column is the card title. */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  onRowClick,
  isSelected,
  animateRows,
}: DataTableProps<T>) {
  const Row: React.ElementType = animateRows ? MotionTableRow : TableRow
  const Item: React.ElementType = animateRows ? motion.li : 'li'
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
            {rows.map((row, index) => (
              <Row
                {...(animateRows ? rowEnter(index) : {})}
                key={getRowKey(row)}
                data-state={isSelected?.(row) ? 'selected' : undefined}
                onClick={onRowClick && (() => onRowClick(row))}
                className={cn(
                  'h-16 border-[#E8E1D6] transition-colors duration-200 hover:bg-[#FBF8F3] data-[state=selected]:bg-[#ECE9FF]/60',
                  onRowClick && 'cursor-pointer',
                )}
              >
                {columns.map((column) => (
                  <TableCell key={column.id} className={column.className}>
                    {column.cell(row)}
                  </TableCell>
                ))}
              </Row>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((row, index) => (
          <Item
            {...(animateRows ? rowEnter(index) : {})}
            key={getRowKey(row)}
            onClick={onRowClick && (() => onRowClick(row))}
            className={cn(
              'flex flex-col gap-3 rounded-2xl border border-[#E8E1D6] bg-[#FBF8F3]/60 p-4 transition-colors duration-200',
              onRowClick && 'cursor-pointer',
              isSelected?.(row) && 'border-[#5B4BFF] bg-[#ECE9FF]/60',
            )}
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
          </Item>
        ))}
      </ul>
    </>
  )
}
