import React, { useEffect, useId, useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useMediaQuery from '../use-media-query'
import type { ResponsiveBreakpoint } from '../use-media-query/use-media-query'
import Burger from '../Burger'
import styles from './Navbar.module.css'

interface Props {
  // the logo or the name of the product, at the start
  brand?: React.ReactNode
  // buttons at the end, such as a theme switch or the account
  actions?: React.ReactNode
  // up to this breakpoint the links fold into a menu
  breakpoint?: Exclude<ResponsiveBreakpoint, 'mobile'>
  // stays at the top while the page scrolls
  sticky?: boolean
  // the name of the links, read by screen readers
  label?: string
  menuLabel?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLElement>, keyof Props>
export type NavbarProps = Props & NativeAttrs

const NavbarComponent = React.forwardRef<
  HTMLElement,
  React.PropsWithChildren<NavbarProps>
>(
  (
    {
      brand,
      actions,
      breakpoint = 'xs',
      sticky = false,
      label = 'Main',
      menuLabel = 'Menu',
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const id = useId()
    const compact = useMediaQuery(breakpoint, { match: 'down' })
    const [open, setOpen] = useState(false)

    useEffect(() => {
      if (!compact) setOpen(false)
    }, [compact])

    return (
      <header
        ref={ref}
        className={useClasses(
          styles.navbar,
          { [styles.sticky]: sticky },
          className
        )}
        {...props}
        style={
          {
            '--navbar-color': theme.palette.foreground,
            '--navbar-muted': theme.palette.accents_5,
            '--navbar-bg': theme.palette.background,
            '--navbar-border': theme.palette.border,
            '--navbar-hover': theme.palette.accents_1,
            '--navbar-active': theme.palette.accents_2,
            '--navbar-focus': theme.palette.primary,
            '--navbar-radius': theme.layout.radius,
            fontSize: SCALES.font(0.875),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) setOpen(false)
        }}
      >
        <div
          className={styles.bar}
          style={{
            height: SCALES.height(4),
            padding: `0 ${SCALES.pr(1)} 0 ${SCALES.pl(1)}`
          }}
        >
          {brand && <div className={styles.brand}>{brand}</div>}
          {!compact && (
            <nav aria-label={label} className={styles.links}>
              {children}
            </nav>
          )}
          {actions && <div className={styles.actions}>{actions}</div>}
          {compact && (
            <Burger
              opened={open}
              label={menuLabel}
              aria-controls={`${id}-menu`}
              onClick={() => setOpen(!open)}
            />
          )}
        </div>
        {compact && open && (
          <nav
            id={`${id}-menu`}
            aria-label={label}
            className={styles.panel}
            // a link that is followed closes the menu
            onClick={(event) => {
              if ((event.target as HTMLElement).closest('a')) setOpen(false)
            }}
          >
            {children}
          </nav>
        )}
      </header>
    )
  }
)

NavbarComponent.displayName = 'BolioUINavbar'
const Navbar = withScale(NavbarComponent)
export default Navbar
