import React, { useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import { SidebarContext } from './sidebar-context'
import styles from './Sidebar.module.css'

interface Props {
  // on top, such as the logo
  header?: React.ReactNode
  // at the bottom, such as the account
  footer?: React.ReactNode
  // only the icons show, to control it
  collapsed?: boolean
  initialCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  // shows the button that folds and unfolds it
  collapsible?: boolean
  collapseLabel?: string
  expandLabel?: string
  // the name of the navigation, read by screen readers
  label?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLElement>, keyof Props>
export type SidebarProps = Props & NativeAttrs

const SidebarComponent = React.forwardRef<
  HTMLElement,
  React.PropsWithChildren<SidebarProps>
>(
  (
    {
      header,
      footer,
      collapsed: customCollapsed,
      initialCollapsed = false,
      onCollapsedChange,
      collapsible = false,
      collapseLabel = 'Collapse sidebar',
      expandLabel = 'Expand sidebar',
      label = 'Sidebar',
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const [selfCollapsed, setSelfCollapsed] = useState(initialCollapsed)
    const collapsed =
      customCollapsed !== undefined ? customCollapsed : selfCollapsed
    const toggle = () => {
      if (customCollapsed === undefined) setSelfCollapsed(!collapsed)
      if (onCollapsedChange) onCollapsedChange(!collapsed)
    }

    return (
      <SidebarContext.Provider value={{ collapsed }}>
        <nav
          ref={ref}
          aria-label={label}
          className={useClasses(
            styles.sidebar,
            { [styles.collapsed]: collapsed },
            className
          )}
          {...props}
          style={
            {
              '--sidebar-color': theme.palette.foreground,
              '--sidebar-muted': theme.palette.accents_5,
              '--sidebar-hover': theme.palette.accents_1,
              '--sidebar-active': theme.palette.accents_2,
              '--sidebar-border': theme.palette.border,
              '--sidebar-focus': theme.palette.primary,
              '--sidebar-badge': theme.palette.accents_2,
              '--sidebar-radius': theme.layout.radius,
              width: collapsed ? '3.75em' : SCALES.width(15),
              fontSize: SCALES.font(0.875),
              margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
              ...style
            } as React.CSSProperties
          }
        >
          {header && <div className={styles.header}>{header}</div>}
          <div className={styles.body}>{children}</div>
          {(footer || collapsible) && (
            <div className={styles.footer}>
              {footer}
              {collapsible && (
                <button
                  type="button"
                  className={styles.toggle}
                  aria-label={collapsed ? expandLabel : collapseLabel}
                  aria-expanded={!collapsed}
                  onClick={toggle}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <path d="M9 4v16" />
                  </svg>
                </button>
              )}
            </div>
          )}
        </nav>
      </SidebarContext.Provider>
    )
  }
)

SidebarComponent.displayName = 'BolioUISidebar'
const Sidebar = withScale(SidebarComponent)
export default Sidebar
