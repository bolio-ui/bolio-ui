import React, { useMemo, useState } from 'react'
import useUncontrolled from '../use-uncontrolled'
import useClasses from '../use-classes'
import type { ScaleProps } from '../use-scale'
import useScale, { withScale } from '../use-scale'
import useTheme from '../use-theme'
import Button from '../Button'
import DownloadTrigger from '../DownloadTrigger'
import Input from '../Input'
import Menu from '../Menu'
import Table from '../Table'
import type { TableColumnRender, TableDataItemBase, TableProps } from '../Table'
import styles from './DataGrid.module.css'

export type DataGridColumn<Item extends TableDataItemBase> = {
  prop: keyof Item & string
  label: string
  width?: number
  // the header sorts the rows by this column
  sortable?: boolean
  sorter?: (a: Item, b: Item) => number
  render?: TableColumnRender<Item>
  // starts hidden, until the user shows it in the columns menu
  hidden?: boolean
  // leaves the column out of the search. A hidden column is never searched.
  searchable?: boolean
}

type TableOptions<Item extends TableDataItemBase> = Omit<
  TableProps<Item>,
  'data' | 'initialData' | 'children'
>

interface Props<Item extends TableDataItemBase> {
  data: Array<Item>
  columns: Array<DataGridColumn<Item>>
  // a field above the table that keeps the rows with the typed text
  searchable?: boolean
  search?: string
  initialSearch?: string
  onSearchChange?: (search: string) => void
  searchLabel?: string
  searchPlaceholder?: string
  // a menu to show and hide the columns
  columnToggle?: boolean
  columnsLabel?: string
  // a button that downloads the rows in view, with the visible columns, as CSV
  exportable?: boolean
  exportLabel?: string
  exportName?: string
  // what to say under the head when there are no rows, and when the search
  // keeps none
  noRowsText?: string
  noResultsText?: string
  // the text of the row count, such as "3 of 20 rows"
  countLabel?: (shown: number, total: number) => string
  // more controls at the end of the toolbar
  toolbar?: React.ReactNode
  className?: string
}

export type DataGridProps<Item extends TableDataItemBase> = Props<Item> &
  TableOptions<Item>

const escapeCsv = (value: unknown) => {
  const text = value === null || value === undefined ? '' : String(value)
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

const DataGridComponent = <Item extends TableDataItemBase>(
  {
    data,
    columns,
    searchable = true,
    search: customSearch,
    initialSearch,
    onSearchChange,
    searchLabel = 'Search rows',
    searchPlaceholder = 'Search',
    columnToggle = true,
    columnsLabel = 'Columns',
    exportable = false,
    exportLabel = 'Export CSV',
    exportName = 'data.csv',
    noRowsText = 'No rows.',
    noResultsText = 'No rows match the search. Clear it to see all rows.',
    countLabel = (shown, total) => `${shown} of ${total} rows`,
    toolbar,
    className = '',
    style,
    ...tableProps
  }: DataGridProps<Item> & { style?: React.CSSProperties },
  ref: React.Ref<HTMLDivElement>
) => {
  const theme = useTheme()
  const { SCALES } = useScale()
  const [search, setSearch] = useUncontrolled<string>({
    value: customSearch,
    defaultValue: initialSearch,
    finalValue: '',
    onChange: onSearchChange
  })
  const [hidden, setHidden] = useState<Set<string>>(
    () => new Set(columns.filter((column) => column.hidden).map((c) => c.prop))
  )
  const visible = useMemo(
    () => columns.filter((column) => !hidden.has(column.prop)),
    [columns, hidden]
  )

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return data
    const searched = visible.filter((column) => column.searchable !== false)
    return data.filter((row) =>
      searched.some((column) =>
        String(row[column.prop] ?? '')
          .toLowerCase()
          .includes(term)
      )
    )
  }, [data, search, visible])

  const csv = useMemo(
    () =>
      [
        visible.map((column) => escapeCsv(column.label)).join(','),
        ...rows.map((row) =>
          visible.map((column) => escapeCsv(row[column.prop])).join(',')
        )
      ].join('\n'),
    [rows, visible]
  )

  const toggle = (prop: string, show: boolean) =>
    setHidden((current) => {
      const next = new Set(current)
      if (show) next.delete(prop)
      else next.add(prop)
      return next
    })

  const gridStyle = {
    '--grid-muted': theme.palette.accents_5,
    width: SCALES.width(1, '100%'),
    margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
    ...style
  } as React.CSSProperties

  return (
    <div
      ref={ref}
      className={useClasses(styles.grid, className)}
      style={gridStyle}
    >
      <div className={styles.toolbar}>
        {searchable && (
          <div className={styles.search}>
            <Input
              width="100%"
              aria-label={searchLabel}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        )}
        {columnToggle && (
          <Menu trigger={<Button auto>{columnsLabel}</Button>}>
            {columns.map((column) => (
              <Menu.CheckboxItem
                key={column.prop}
                checked={!hidden.has(column.prop)}
                onChange={(checked) => toggle(column.prop, checked)}
              >
                {column.label}
              </Menu.CheckboxItem>
            ))}
          </Menu>
        )}
        {exportable && (
          <DownloadTrigger
            data={csv}
            fileName={exportName}
            mimeType="text/csv;charset=utf-8"
          >
            <Button auto>{exportLabel}</Button>
          </DownloadTrigger>
        )}
        {toolbar}
        <span className={styles.spacer} />
        <span className={styles.count} aria-live="polite">
          {countLabel(rows.length, data.length)}
        </span>
      </div>
      <Table {...(tableProps as TableOptions<Item>)} data={rows}>
        {columns.map((column) => (
          <Table.Column<Item>
            key={column.prop}
            prop={column.prop}
            width={column.width}
            sortable={column.sortable}
            sorter={column.sorter}
            render={column.render}
            hidden={hidden.has(column.prop)}
          >
            {column.label}
          </Table.Column>
        ))}
      </Table>
      {rows.length === 0 && (
        <p className={styles.empty} role="status">
          {search.trim() && data.length ? noResultsText : noRowsText}
        </p>
      )}
    </div>
  )
}

// a generic function cannot be expressed by forwardRef and withScale, which
// is why the result gets its type here
type DataGridType = {
  <Item extends TableDataItemBase>(
    props: DataGridProps<Item> &
      ScaleProps & { style?: React.CSSProperties } & {
        ref?: React.Ref<HTMLDivElement>
      }
  ): React.JSX.Element
  displayName?: string
}

const DataGrid = withScale(
  React.forwardRef(DataGridComponent)
) as unknown as DataGridType
DataGrid.displayName = 'BolioUIDataGrid'
export default DataGrid
