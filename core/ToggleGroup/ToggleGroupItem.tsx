import React from 'react'
import useClasses from '../use-classes'
import { useToggleGroupContext } from './ToggleGroupContext'
import styles from './ToggleGroup.module.css'

interface Props {
  value: string
  disabled?: boolean
  className?: string
}

type NativeAttrs = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  keyof Props | 'type'
>
export type ToggleGroupItemProps = Props & NativeAttrs

const ToggleGroupItem = React.forwardRef<
  HTMLButtonElement,
  React.PropsWithChildren<ToggleGroupItemProps>
>(
  (
    { value, disabled = false, className = '', children, onClick, ...props },
    ref
  ) => {
    const group = useToggleGroupContext()
    const pressed = group.pressed(value)
    return (
      <button
        ref={ref}
        type="button"
        aria-pressed={pressed}
        disabled={disabled || group.disabled}
        className={useClasses(styles.item, className)}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) group.toggle(value)
        }}
        {...props}
      >
        {children}
      </button>
    )
  }
)

ToggleGroupItem.displayName = 'BolioUIToggleGroupItem'
export default ToggleGroupItem
