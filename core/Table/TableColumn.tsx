import type React from 'react'
import { useEffect } from 'react'
import { useTableContext } from './TableContext'
import logWarning from '../utils/log-warning'
import type { TableColumnRender, TableDataItemBase } from './TableTypes'

// module level, so the effect below does not run again on every render
const defaultRender = () => {}

export type TableColumnProps<TableDataItem extends TableDataItemBase> = {
  prop: keyof TableDataItem
  label?: string
  width?: number
  className?: string
  // the header becomes a button that sorts the rows by this column
  sortable?: boolean
  // keeps the column out of the table, with the order and the state of the
  // table untouched
  hidden?: boolean
  // how two rows compare, when the default order of the values does not fit
  sorter?: (a: TableDataItem, b: TableDataItem) => number
  render?: TableColumnRender<TableDataItem>
}

const TableColumn = <TableDataItem extends TableDataItemBase>(
  columnProps: React.PropsWithChildren<TableColumnProps<TableDataItem>>
) => {
  const {
    children,
    prop,
    label,
    width,
    className = '',
    sortable = false,
    hidden = false,
    sorter,
    render: renderHandler = defaultRender
  } = columnProps
  const { updateColumn } = useTableContext<TableDataItem>()
  const safeProp = String(prop).trim()
  if (!safeProp) {
    logWarning('The props "prop" is required.', 'Table.Column')
  }

  useEffect(() => {
    updateColumn({
      label: children || label,
      prop: safeProp,
      width,
      className,
      sortable,
      hidden,
      sorter,
      renderHandler
    })
  }, [
    children,
    label,
    safeProp,
    width,
    className,
    sortable,
    hidden,
    sorter,
    renderHandler,
    updateColumn
  ])

  return null
}

TableColumn.displayName = 'BolioUITableColumn'
export default TableColumn
