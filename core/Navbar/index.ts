import Navbar from './Navbar'
import NavbarLink from './NavbarLink'

export type NavbarComponentType = typeof Navbar & {
  Link: typeof NavbarLink
}
;(Navbar as NavbarComponentType).Link = NavbarLink

export type { NavbarProps } from './Navbar'
export type { NavbarLinkProps } from './NavbarLink'
export default Navbar as NavbarComponentType
