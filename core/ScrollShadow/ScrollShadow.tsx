import React, { useEffect, useRef } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import { addColorAlpha } from '../utils/color'
import styles from './ScrollShadow.module.css'

interface Props {
  orientation?: 'vertical' | 'horizontal'
  // length of the shadow, any CSS length
  size?: string
  // color of the surface behind the content, to hide the shadow at the ends
  background?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type ScrollShadowProps = Props & NativeAttrs

const ScrollShadowComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<ScrollShadowProps>
>(
  (
    {
      orientation = 'vertical',
      size = '1.5em',
      background,
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const node = useRef<HTMLDivElement | null>(null)

    const setRefs = (element: HTMLDivElement | null) => {
      node.current = element
      if (typeof ref === 'function') ref(element)
      else if (ref) ref.current = element
    }

    // the wheel and a vertical trackpad swipe scroll a sideways area, until
    // it reaches an end, where the page takes over again
    useEffect(() => {
      const element = node.current
      if (!element || orientation !== 'horizontal') return
      const onWheel = (event: WheelEvent) => {
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
        const max = element.scrollWidth - element.clientWidth
        const next = Math.min(
          max,
          Math.max(0, element.scrollLeft + event.deltaY)
        )
        if (next === element.scrollLeft) return
        event.preventDefault()
        element.scrollLeft = next
      }
      element.addEventListener('wheel', onWheel, { passive: false })
      return () => element.removeEventListener('wheel', onWheel)
    }, [orientation])
    const shadowStyle = {
      '--scroll-shadow-size': size,
      '--scroll-shadow-bg': background || theme.palette.background,
      '--scroll-shadow-color': addColorAlpha(theme.palette.foreground, 0.2),
      '--scroll-shadow-focus': theme.palette.foreground,
      width: SCALES.width(1, 'auto'),
      height: SCALES.height(1, 'auto'),
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    return (
      <div
        ref={setRefs}
        tabIndex={0}
        className={useClasses(styles.root, styles[orientation], className)}
        {...props}
        style={shadowStyle}
      >
        {children}
      </div>
    )
  }
)

ScrollShadowComponent.displayName = 'BolioUIScrollShadow'
const ScrollShadow = withScale(ScrollShadowComponent)
export default ScrollShadow
