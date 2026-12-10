import Sidebar from './Sidebar'
import SidebarSection from './SidebarSection'
import SidebarItem from './SidebarItem'

export type SidebarComponentType = typeof Sidebar & {
  Section: typeof SidebarSection
  Item: typeof SidebarItem
}
;(Sidebar as SidebarComponentType).Section = SidebarSection
;(Sidebar as SidebarComponentType).Item = SidebarItem

export type { SidebarProps } from './Sidebar'
export type { SidebarSectionProps } from './SidebarSection'
export type { SidebarItemProps } from './SidebarItem'
export default Sidebar as SidebarComponentType
