import React from 'react'
import useClasses from '../use-classes'
import styles from './Navbar.module.css'

interface Props {
  // the page the user is on
  active?: boolean
  className?: string
}

type NativeAttrs = Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof Props
>
export type NavbarLinkProps = Props & NativeAttrs

const NavbarLink = React.forwardRef<
  HTMLAnchorElement,
  React.PropsWithChildren<NavbarLinkProps>
>(({ active = false, className = '', ...props }, ref) => (
  <a
    ref={ref}
    className={useClasses(styles.link, className)}
    aria-current={active ? 'page' : undefined}
    {...props}
  />
))

NavbarLink.displayName = 'BolioUINavbarLink'
export default NavbarLink
