import React, {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState
} from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useClickAway from '../utils/use-click-away'
import useRtl from '../utils/use-rtl'
import { getSurface } from '../utils/surface'
import styles from './NavigationMenu.module.css'

// the time to cross the gap between the item and its panel
const LEAVE_DELAY = 150

interface NavigationConfig {
  active: string | null
  setActive: (id: string | null) => void
  scheduleClose: () => void
  cancelClose: () => void
}

const NavigationContext = createContext<NavigationConfig | null>(null)

interface Props {
  // names the navigation for screen readers
  'aria-label'?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLElement>, keyof Props>
export type NavigationMenuProps = Props & NativeAttrs

const NavigationMenuComponent = React.forwardRef<
  HTMLElement,
  React.PropsWithChildren<NavigationMenuProps>
>(({ className = '', style, children, onKeyDown, ...props }, ref) => {
  const theme = useTheme()
  const { SCALES } = useScale()
  const root = useRef<HTMLElement | null>(null)
  const rtl = useRtl(root as React.RefObject<HTMLElement | null>)
  const [active, setActive] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const cancelClose = () => clearTimeout(timer.current)
  const scheduleClose = () => {
    cancelClose()
    timer.current = setTimeout(() => setActive(null), LEAVE_DELAY)
  }
  useEffect(() => cancelClose, [])
  useClickAway(root as React.RefObject<HTMLElement>, () => setActive(null))

  const setRefs = (element: HTMLElement | null) => {
    root.current = element
    if (typeof ref === 'function') ref(element)
    else if (ref) ref.current = element
  }

  const keyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)
    if (event.key === 'Escape' && active !== null) {
      event.preventDefault()
      // the focus goes back to the item that was open
      root.current
        ?.querySelector<HTMLElement>(
          `[data-navigation-trigger="${CSS.escape(active)}"]`
        )
        ?.focus()
      return setActive(null)
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const triggers = Array.from(
      root.current?.querySelectorAll<HTMLElement>(
        '[data-navigation-trigger]'
      ) ?? []
    )
    const from = triggers.indexOf(event.target as HTMLElement)
    // only from the items of the bar, inside a panel the arrows are free
    if (from < 0) return
    event.preventDefault()
    const forward = (event.key === 'ArrowRight') !== rtl
    triggers[
      (from + (forward ? 1 : -1) + triggers.length) % triggers.length
    ].focus()
  }

  const surface = getSurface(theme)
  const navStyle = {
    '--nav-font-size': SCALES.font(0.875),
    '--nav-color': theme.palette.foreground,
    '--nav-muted': theme.palette.accents_5,
    '--nav-hover': theme.palette.accents_2,
    '--nav-border': theme.palette.border,
    '--nav-focus': theme.palette.accents_5,
    '--nav-radius': theme.layout.radius,
    '--nav-surface': surface.bg,
    '--nav-shadow': surface.shadow,
    margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
    ...style
  } as React.CSSProperties

  return (
    <NavigationContext.Provider
      value={{ active, setActive, scheduleClose, cancelClose }}
    >
      <nav
        {...props}
        ref={setRefs}
        className={useClasses(styles.nav, className)}
        style={navStyle}
        onKeyDown={keyDown}
      >
        <ul className={styles.list}>{children}</ul>
      </nav>
    </NavigationContext.Provider>
  )
})

NavigationMenuComponent.displayName = 'BolioUINavigationMenu'
export const NavigationMenu = withScale(NavigationMenuComponent)

interface ItemProps {
  label: React.ReactNode
  // makes the item a link. Without it the item opens its panel (the children).
  href?: string
  // the page the user is on
  active?: boolean
  className?: string
}

export type NavigationMenuItemProps = ItemProps

export const NavigationMenuItem: React.FC<
  React.PropsWithChildren<ItemProps>
> = ({ label, href, active = false, className = '', children }) => {
  const id = useId()
  const panelId = `${id}-panel`
  const nav = useContext(NavigationContext)
  const hasPanel = children !== undefined && children !== null
  const open = nav?.active === id
  const itemClass = useClasses(styles.item, className)

  if (!hasPanel) {
    return (
      <li className={itemClass}>
        <a
          href={href}
          data-navigation-trigger={id}
          aria-current={active ? 'page' : undefined}
          className={styles.trigger}
          onMouseEnter={() => nav?.setActive(null)}
        >
          {label}
        </a>
      </li>
    )
  }

  return (
    <li
      className={itemClass}
      onMouseEnter={() => {
        nav?.cancelClose()
        nav?.setActive(id)
      }}
      onMouseLeave={() => nav?.scheduleClose()}
    >
      <button
        type="button"
        data-navigation-trigger={id}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className={styles.trigger}
        onClick={() => nav?.setActive(open ? null : id)}
      >
        {label}
        <svg
          className={styles.chevron}
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div id={panelId} className={styles.panel}>
          {children}
        </div>
      )}
    </li>
  )
}
NavigationMenuItem.displayName = 'BolioUINavigationMenuItem'

interface LinkProps {
  title: React.ReactNode
  description?: React.ReactNode
}

export type NavigationMenuLinkProps = LinkProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>

// A link for the panel of an item: a title with a short description.
export const NavigationMenuLink = React.forwardRef<
  HTMLAnchorElement,
  NavigationMenuLinkProps
>(({ title, description, className = '', ...props }, ref) => (
  <a ref={ref} className={useClasses(styles.link, className)} {...props}>
    <span className={styles.linkTitle}>{title}</span>
    {description && (
      <span className={styles.linkDescription}>{description}</span>
    )}
  </a>
))
NavigationMenuLink.displayName = 'BolioUINavigationMenuLink'
