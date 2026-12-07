import React, { useRef, useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useUncontrolled from '../use-uncontrolled'
import {
  clamp,
  hexToHsv,
  hsvToHex,
  normalizeHex
} from '../ColorPicker/color-utils'
import type { Hsv } from '../ColorPicker/color-utils'
import styles from '../ColorPicker/ColorPicker.module.css'

interface Props {
  // "#rrggbb" or "#rgb"
  value?: string
  initialValue?: string
  // called with "#rrggbb" in lowercase
  onChange?: (hex: string) => void
  // the hue of the area, from 0 to 360, to pair it with a HueSlider
  hue?: number
  disabled?: boolean
  // accessible name of the thumb
  label?: string
  className?: string
}

type NativeAttrs = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  keyof Props | 'defaultValue'
>
export type ColorAreaProps = Props & NativeAttrs

const percent = (value: number) => Math.round(value * 100)

const ColorAreaComponent = React.forwardRef<HTMLDivElement, ColorAreaProps>(
  (
    {
      value: customValue,
      initialValue = '#000000',
      onChange,
      hue,
      disabled = false,
      label = 'Saturation and brightness',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const [value, setValue] = useUncontrolled<string>({
      value: customValue,
      defaultValue: normalizeHex(initialValue) ?? '#000000',
      onChange
    })
    const hex = normalizeHex(value) ?? '#000000'
    // kept as hue, saturation and brightness: a hex code forgets the hue of a
    // gray, so the thumb would jump along the edges
    const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(hex))
    if (hsvToHex(hsv) !== hex) setHsv(hexToHsv(hex))
    const current = { ...hsv, h: hue ?? hsv.h }
    const area = useRef<HTMLDivElement>(null)

    const update = (next: Hsv) => {
      setHsv(next)
      const out = hsvToHex(next)
      if (out !== hex) setValue(out)
    }

    const pick = (event: React.PointerEvent<HTMLDivElement>) => {
      const rect = area.current?.getBoundingClientRect()
      if (!rect || !rect.width || !rect.height) return
      update({
        h: current.h,
        s: clamp((event.clientX - rect.left) / rect.width),
        v: 1 - clamp((event.clientY - rect.top) / rect.height)
      })
    }

    const keyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const step = event.shiftKey ? 0.1 : 0.01
      const moves: Record<string, Partial<Hsv>> = {
        ArrowLeft: { s: clamp(current.s - step) },
        ArrowRight: { s: clamp(current.s + step) },
        ArrowUp: { v: clamp(current.v + step) },
        ArrowDown: { v: clamp(current.v - step) }
      }
      if (disabled || !moves[event.key]) return
      event.preventDefault()
      update({ ...current, ...moves[event.key] })
    }

    const setRefs = (element: HTMLDivElement | null) => {
      ;(area as React.MutableRefObject<HTMLDivElement | null>).current = element
      if (typeof ref === 'function') ref(element)
      else if (ref) ref.current = element
    }

    return (
      <div
        {...props}
        ref={setRefs}
        className={useClasses(styles.panel, className, {
          [styles.disabled]: disabled
        })}
        style={
          {
            '--picker-focus': theme.palette.primary,
            '--picker-radius': theme.layout.radius,
            backgroundColor: hsvToHex({ h: current.h, s: 1, v: 1 }),
            width: SCALES.width(1, '15em'),
            height: SCALES.height(10),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
        onPointerDown={(event) => {
          if (disabled || event.button !== 0) return
          event.currentTarget.setPointerCapture?.(event.pointerId)
          pick(event)
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture?.(event.pointerId))
            pick(event)
        }}
      >
        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent(current.s)}
          aria-valuetext={`${percent(current.s)}% saturation, ${percent(current.v)}% brightness`}
          aria-disabled={disabled || undefined}
          className={styles.thumb}
          style={{
            left: `${current.s * 100}%`,
            top: `${(1 - current.v) * 100}%`,
            backgroundColor: hsvToHex(current)
          }}
          onKeyDown={keyDown}
        />
      </div>
    )
  }
)

ColorAreaComponent.displayName = 'BolioUIColorArea'
const ColorArea = withScale(ColorAreaComponent)
export default ColorArea
