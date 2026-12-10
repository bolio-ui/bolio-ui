import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink
} from './NavigationMenu'

export type NavigationMenuComponentType = typeof NavigationMenu & {
  Item: typeof NavigationMenuItem
  Link: typeof NavigationMenuLink
}
;(NavigationMenu as NavigationMenuComponentType).Item = NavigationMenuItem
;(NavigationMenu as NavigationMenuComponentType).Link = NavigationMenuLink

export type {
  NavigationMenuProps,
  NavigationMenuItemProps,
  NavigationMenuLinkProps
} from './NavigationMenu'
export default NavigationMenu as NavigationMenuComponentType
