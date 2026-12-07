import ToggleGroup from './ToggleGroup'
import ToggleGroupItem from './ToggleGroupItem'

export type ToggleGroupComponentType = typeof ToggleGroup & {
  Item: typeof ToggleGroupItem
}
;(ToggleGroup as ToggleGroupComponentType).Item = ToggleGroupItem

export type { ToggleGroupProps } from './ToggleGroup'
export type { ToggleGroupItemProps } from './ToggleGroupItem'
export default ToggleGroup as ToggleGroupComponentType
