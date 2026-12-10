import { Menubar, MenubarMenu } from './Menubar'

export type MenubarComponentType = typeof Menubar & {
  Menu: typeof MenubarMenu
}
;(Menubar as MenubarComponentType).Menu = MenubarMenu

export type { MenubarProps } from './Menubar'
export default Menubar as MenubarComponentType
