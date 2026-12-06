import React, { useContext, useId, useRef, useState } from 'react'
import useTheme from '../use-theme'
import useClasses from '../use-classes'
import useRtl from '../utils/use-rtl'
import { withScale } from '../use-scale'
import Button from '../Button'
import Menu from '../Menu'
import { MenubarContext } from './MenubarContext'
import styles from './Menubar.module.css'

interface Props {
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type MenubarProps = Props & NativeAttrs

const MenubarComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<MenubarProps>
>(({ className = '', style, children, ...props }, ref) => {
  const theme = useTheme()
  const root = useRef<HTMLDivElement | null>(null)
  const rtl = useRtl(root)
  const [active, setActiveState] = useState<string | null>(null)

  const setRefs = (element: HTMLDivElement | null) => {
    root.current = element
    if (typeof ref === 'function') ref(element)
    else if (ref) ref.current = element
  }

  // Left and Right move between the menus. The keys of the open list bubble
  // here too (through the portal), unless the list used them for a submenu.
  const keyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    props.onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const triggers = Array.from(
      root.current?.querySelectorAll<HTMLElement>('[data-menubar-trigger]') ??
        []
    ).filter((trigger) => !trigger.hasAttribute('disabled'))
    const from = triggers.findIndex(
      (trigger) =>
        trigger === document.activeElement ||
        trigger.dataset.menubarTrigger === active
    )
    if (from < 0) return
    event.preventDefault()
    const forward = (event.key === 'ArrowRight') !== rtl
    const next =
      triggers[(from + (forward ? 1 : -1) + triggers.length) % triggers.length]
    next.focus()
    // an open menu follows the focus
    if (active !== null) setActiveState(next.dataset.menubarTrigger ?? null)
  }

  return (
    <MenubarContext.Provider
      value={{ active, setActive: (next) => setActiveState(next) }}
    >
      <div
        {...props}
        ref={setRefs}
        role="menubar"
        className={useClasses(styles.menubar, className)}
        style={
          {
            '--menubar-border': theme.palette.border,
            '--menubar-radius': theme.layout.radius,
            ...style
          } as React.CSSProperties
        }
        onKeyDown={keyDown}
      >
        {children}
      </div>
    </MenubarContext.Provider>
  )
})

MenubarComponent.displayName = 'BolioUIMenubar'
export const Menubar = withScale(MenubarComponent)

interface MenuProps {
  // the name on the bar
  label: React.ReactNode
  disabled?: boolean
}

// One menu of the bar: the items are the ones of Menu.
export const MenubarMenu: React.FC<React.PropsWithChildren<MenuProps>> = ({
  label,
  disabled = false,
  children
}) => {
  const id = useId()
  const bar = useContext(MenubarContext)
  const [selfVisible, setSelfVisible] = useState(false)
  const visible = bar ? bar.active === id : selfVisible

  return (
    <Menu
      visible={visible}
      onVisibleChange={(next) => {
        if (!bar) return setSelfVisible(next)
        bar.setActive((current) =>
          next ? id : current === id ? null : current
        )
      }}
      trigger={
        <Button
          auto
          subtle
          scale={0.75}
          disabled={disabled}
          role="menuitem"
          data-menubar-trigger={id}
          // with a menu open, moving over another one switches to it
          onMouseEnter={() => bar?.active != null && bar.setActive(() => id)}
        >
          {label}
        </Button>
      }
    >
      {children}
    </Menu>
  )
}
MenubarMenu.displayName = 'BolioUIMenubarMenu'
