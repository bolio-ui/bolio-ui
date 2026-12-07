import React, { useImperativeHandle, useMemo, useRef } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useUncontrolled from '../use-uncontrolled'
import useRtl from '../utils/use-rtl'
import { isDarkPalette } from '../utils/variant-colors'
import SliderDot from '../Slider/SliderDot'
import SliderMark from '../Slider/SliderMark'
import { getColors } from '../Slider/styles'
import type { SliderTypes } from '../Slider/Slider'
import sliderStyles from '../Slider/Slider.module.css'
import styles from './RangeSlider.module.css'

export type RangeSliderValue = [number, number]

interface Props {
  // the lower and the upper end of the range
  value?: RangeSliderValue
  initialValue?: RangeSliderValue
  onChange?: (value: RangeSliderValue) => void
  min?: number
  max?: number
  step?: number
  type?: SliderTypes
  disabled?: boolean
  hideValue?: boolean
  showMarkers?: boolean
  // accessible names of the lower and the upper thumb
  labels?: [string, string]
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type RangeSliderProps = Props & NativeAttrs

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

const decimals = (step: number) => (String(step).split('.')[1] || '').length

const RangeSliderComponent = React.forwardRef<HTMLDivElement, RangeSliderProps>(
  (
    {
      value: customValue,
      initialValue,
      onChange,
      min = 0,
      max = 100,
      step = 1,
      type = 'default' as SliderTypes,
      disabled = false,
      hideValue = false,
      showMarkers = false,
      labels = ['Minimum', 'Maximum'],
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const root = useRef<HTMLDivElement>(null)
    useImperativeHandle(ref, () => root.current as HTMLDivElement)
    const lowThumb = useRef<HTMLDivElement>(null)
    const highThumb = useRef<HTMLDivElement>(null)
    const dragging = useRef<0 | 1 | null>(null)
    const rtl = useRtl(root)

    const [value, setValue] = useUncontrolled<RangeSliderValue>({
      value: customValue,
      defaultValue: initialValue,
      finalValue: [min, max],
      onChange
    })
    const [low, high] = value

    const ratio = (current: number) => ((current - min) / (max - min)) * 100
    const place = (current: number) =>
      rtl ? 100 - ratio(current) : ratio(current)

    const snap = (raw: number) =>
      clamp(
        Number(
          (Math.round((raw - min) / step) * step + min).toFixed(decimals(step))
        ),
        min,
        max
      )

    const valueAt = (clientX: number) => {
      const rect = root.current?.getBoundingClientRect()
      if (!rect || !rect.width) return min
      const offset = rtl ? rect.right - clientX : clientX - rect.left
      return snap(min + clamp(offset / rect.width, 0, 1) * (max - min))
    }

    // the thumbs never cross
    const update = (index: 0 | 1, next: number) => {
      const current = index === 0 ? Math.min(next, high) : Math.max(next, low)
      if (current === value[index]) return
      setValue(index === 0 ? [current, high] : [low, current])
    }

    const pointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      if (disabled || event.button !== 0) return
      const target = event.target as Node
      let index: 0 | 1
      if (lowThumb.current?.contains(target)) index = 0
      else if (highThumb.current?.contains(target)) index = 1
      else {
        // a click on the rail moves the closer thumb
        const next = valueAt(event.clientX)
        index =
          Math.abs(next - low) < Math.abs(next - high) ||
          (low === high && next < low)
            ? 0
            : 1
        update(index, next)
      }
      dragging.current = index
      root.current?.setPointerCapture?.(event.pointerId)
      ;(index === 0 ? lowThumb : highThumb).current?.focus()
    }

    const pointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      if (dragging.current !== null)
        update(dragging.current, valueAt(event.clientX))
    }

    const pointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
      dragging.current = null
      root.current?.releasePointerCapture?.(event.pointerId)
    }

    const keyDown =
      (index: 0 | 1) => (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (disabled) return
        const current = value[index]
        const byKey: Record<string, number> = {
          [rtl ? 'ArrowLeft' : 'ArrowRight']: current + step,
          ArrowUp: current + step,
          [rtl ? 'ArrowRight' : 'ArrowLeft']: current - step,
          ArrowDown: current - step,
          PageUp: current + step * 10,
          PageDown: current - step * 10,
          Home: min,
          End: max
        }
        if (!(event.key in byKey)) return
        event.preventDefault()
        update(index, snap(byKey[event.key]))
      }

    const { bg } = useMemo(() => getColors(theme.palette, type), [theme, type])
    const fill = disabled ? theme.palette.accents_3 : bg
    const rail = disabled
      ? theme.palette.accents_2
      : isDarkPalette(theme.palette)
        ? theme.palette.accents_4
        : theme.palette.accents_2
    const from = ratio(low)
    const to = ratio(high)

    const rangeStyle = {
      background: `linear-gradient(to ${rtl ? 'left' : 'right'}, ${rail} ${from}%, ${fill} ${from}%, ${fill} ${to}%, ${rail} ${to}%)`,
      cursor: disabled ? 'not-allowed' : 'pointer',
      '--slider-font-size': SCALES.font(1),
      width: SCALES.width(1, '100%'),
      height: SCALES.height(0.375),
      padding: `${SCALES.pt(0)} ${SCALES.pr(0)} ${SCALES.pb(0)} ${SCALES.pl(0)}`,
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    const thumb = (index: 0 | 1) => (
      <SliderDot
        ref={index === 0 ? lowThumb : highThumb}
        disabled={disabled}
        left={place(value[index])}
        style={{ backgroundColor: fill }}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={labels[index]}
        aria-valuemin={index === 0 ? min : low}
        aria-valuemax={index === 0 ? high : max}
        aria-valuenow={value[index]}
        aria-disabled={disabled || undefined}
        onKeyDown={keyDown(index)}
      >
        {hideValue || value[index]}
      </SliderDot>
    )

    return (
      <div
        ref={root}
        className={useClasses(sliderStyles.slider, styles.range, className)}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        {...props}
        style={rangeStyle}
      >
        {thumb(0)}
        {thumb(1)}
        {showMarkers && (
          <SliderMark max={max} min={min} step={step} rtl={rtl} />
        )}
      </div>
    )
  }
)

RangeSliderComponent.displayName = 'BolioUIRangeSlider'
const RangeSlider = withScale(RangeSliderComponent)
export default RangeSlider
