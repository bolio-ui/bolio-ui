import React, { useContext, useId } from 'react'
import { SidebarContext } from './sidebar-context'
import styles from './Sidebar.module.css'

interface Props {
  title?: React.ReactNode
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type SidebarSectionProps = Props & NativeAttrs

const SidebarSection = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<SidebarSectionProps>
>(({ title, className = '', children, ...props }, ref) => {
  const { collapsed } = useContext(SidebarContext)
  const id = useId()
  return (
    <div
      ref={ref}
      className={`${styles.section} ${className}`.trim()}
      {...props}
    >
      {title && (
        <div
          id={id}
          className={collapsed ? styles.hiddenTitle : styles.sectionTitle}
        >
          {title}
        </div>
      )}
      <ul className={styles.items} aria-labelledby={title ? id : undefined}>
        {React.Children.map(children, (child) =>
          child ? <li className={styles.itemRow}>{child}</li> : null
        )}
      </ul>
    </div>
  )
})

SidebarSection.displayName = 'BolioUISidebarSection'
export default SidebarSection
