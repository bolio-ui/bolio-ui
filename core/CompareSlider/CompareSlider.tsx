import React, { useRef } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useUncontrolled from '../use-uncontrolled'
import styles from './CompareSlider.module.css'

interface Props {
  // shown on the left of the divider
  before: React.ReactNode
  // shown on the right of the divider, and sets the size of the component
  after: React.ReactNode
  // where the divider is, from 0 to 100
  value?: number
  initialValue?: number
  onChange?: (value: number) => void
  // distance of an arrow key, in the same 0 to 100 scale
  step?: number
  // accessible name of the divider
  label?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type CompareSliderProps = Props & NativeAttrs

const clamp = (value: number) => Math.min(100, Math.max(0, value))

const CompareSliderComponent = React.forwardRef<
  HTMLDivElement,
  CompareSliderProps
>(
  (
    {
      before,
      after,
      value: customValue,
      initialValue,
      onChange,
      step = 5,
      label = 'Comparison',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const root = useRef<HTMLDivElement | null>(null)
    const dragging = useRef(false)
    const [value, setValue] = useUncontrolled<number>({
      value: customValue,
      defaultValue: initialValue,
      finalValue: 50,
      onChange
    })

    const setRefs = (element: HTMLDivElement | null) => {
      root.current = element
      if (typeof ref === 'function') ref(element)
      else if (ref) ref.current = element
    }

    const move = (clientX: number) => {
      const rect = root.current?.getBoundingClientRect()
      if (!rect || !rect.width) return
      setValue(clamp(Math.round(((clientX - rect.left) / rect.width) * 100)))
    }

    const keyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const byKey: Record<string, number> = {
        ArrowRight: value + step,
        ArrowUp: value + step,
        ArrowLeft: value - step,
        ArrowDown: value - step,
        PageUp: value + step * 2,
        PageDown: value - step * 2,
        Home: 0,
        End: 100
      }
      if (!(event.key in byKey)) return
      event.preventDefault()
      setValue(clamp(byKey[event.key]))
    }

    const rootStyle = {
      '--compare-position': `${value}%`,
      '--compare-color': theme.palette.background,
      '--compare-thumb-color': theme.palette.foreground,
      '--compare-focus': theme.palette.success,
      '--compare-radius': theme.layout.radius,
      width: SCALES.width(1, '100%'),
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    return (
      // The sides are the left and the right of the picture, so the direction
      // of the page does not flip them.
      <div
        {...props}
        ref={setRefs}
        dir="ltr"
        className={useClasses(styles.compare, className)}
        style={rootStyle}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          dragging.current = true
          root.current?.setPointerCapture?.(event.pointerId)
          move(event.clientX)
        }}
        onPointerMove={(event) => dragging.current && move(event.clientX)}
        onPointerUp={(event) => {
          dragging.current = false
          root.current?.releasePointerCapture?.(event.pointerId)
        }}
      >
        <div className={styles.after}>{after}</div>
        <div className={styles.before}>{before}</div>
        <div className={styles.divider} />
        <div
          className={styles.thumb}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
          onKeyDown={keyDown}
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
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </div>
      </div>
    )
  }
)

CompareSliderComponent.displayName = 'BolioUICompareSlider'
const CompareSlider = withScale(CompareSliderComponent)
export default CompareSlider
