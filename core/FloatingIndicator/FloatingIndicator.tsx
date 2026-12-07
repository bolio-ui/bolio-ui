import React, { useEffect, useState } from 'react'
import useTheme from '../use-theme'
import useClasses from '../use-classes'
import styles from './FloatingIndicator.module.css'

interface Props {
  // the element to cover, the active tab or option for example
  target: HTMLElement | null
  // the element the indicator is placed in, it needs position: relative
  parent: HTMLElement | null
  // length of the move in milliseconds
  duration?: number
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLSpanElement>, keyof Props>
export type FloatingIndicatorProps = Props & NativeAttrs

interface Box {
  top: number
  left: number
  width: number
  height: number
}

// where the target is inside the parent, scroll of the parent included
const measure = (target: HTMLElement, parent: HTMLElement): Box => {
  const outer = parent.getBoundingClientRect()
  const inner = target.getBoundingClientRect()
  return {
    top: inner.top - outer.top + parent.scrollTop - parent.clientTop,
    left: inner.left - outer.left + parent.scrollLeft - parent.clientLeft,
    width: inner.width,
    height: inner.height
  }
}

const FloatingIndicatorComponent = React.forwardRef<
  HTMLSpanElement,
  FloatingIndicatorProps
>(
  (
    { target, parent, duration = 200, className = '', style, ...props },
    ref
  ) => {
    const theme = useTheme()
    const [box, setBox] = useState<Box | null>(null)
    // the first place is drawn without a move, so it does not fly in from 0
    const [moved, setMoved] = useState(false)

    useEffect(() => {
      if (!target || !parent) {
        setBox(null)
        return
      }
      const update = () => setBox(measure(target, parent))
      update()
      const frame = requestAnimationFrame(() => setMoved(true))
      if (typeof ResizeObserver === 'undefined') {
        window.addEventListener('resize', update)
        return () => {
          cancelAnimationFrame(frame)
          window.removeEventListener('resize', update)
        }
      }
      const observer = new ResizeObserver(update)
      observer.observe(target)
      observer.observe(parent)
      return () => {
        cancelAnimationFrame(frame)
        observer.disconnect()
      }
    }, [target, parent])

    const classes = useClasses(styles.indicator, className)

    if (!box) return null

    return (
      <span
        ref={ref}
        aria-hidden="true"
        className={classes}
        {...props}
        style={
          {
            '--indicator-bg': theme.palette.background,
            '--indicator-shadow': theme.expressiveness.shadowSmall,
            '--indicator-radius': theme.layout.radius,
            transform: `translate(${box.left}px, ${box.top}px)`,
            width: box.width,
            height: box.height,
            transitionDuration: moved ? `${duration}ms` : '0ms',
            ...style
          } as React.CSSProperties
        }
      />
    )
  }
)

FloatingIndicatorComponent.displayName = 'BolioUIFloatingIndicator'
export default FloatingIndicatorComponent
