import React, { useContext } from 'react'
import { SidebarContext } from './sidebar-context'
import styles from './Sidebar.module.css'

interface Props {
  icon?: React.ReactNode
  // a link with it, a button without
  href?: string
  // the page the user is on
  active?: boolean
  // a count or a tag at the end, hidden when collapsed
  badge?: React.ReactNode
  onClick?: (event: React.MouseEvent<HTMLElement>) => void
  className?: string
}

export type SidebarItemProps = Props &
  Omit<React.HTMLAttributes<HTMLElement>, keyof Props>

const SidebarItem = React.forwardRef<
  HTMLElement,
  React.PropsWithChildren<SidebarItemProps>
>(
  (
    { icon, href, active = false, badge, className = '', children, ...props },
    ref
  ) => {
    const { collapsed } = useContext(SidebarContext)
    const content = (
      <>
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        <span className={collapsed ? styles.hiddenLabel : styles.label}>
          {children}
        </span>
        {badge !== undefined && !collapsed && (
          <span className={styles.badge}>{badge}</span>
        )}
      </>
    )
    const shared = {
      className: `${styles.item} ${className}`.trim(),
      'aria-current': active ? ('page' as const) : undefined,
      // the name shows on hover when only the icon is left
      title: collapsed && typeof children === 'string' ? children : undefined,
      ...props
    }
    return href ? (
      <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} {...shared}>
        {content}
      </a>
    ) : (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        {...shared}
      >
        {content}
      </button>
    )
  }
)

SidebarItem.displayName = 'BolioUISidebarItem'
export default SidebarItem
