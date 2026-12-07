import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses, { joinClasses } from '../use-classes'
import useUncontrolled from '../use-uncontrolled'
import styles from '../ColorPicker/ColorPicker.module.css'

interface Props {
  // the colors to choose from, any CSS color
  colors: string[]
  // the chosen color, as written in `colors`
  value?: string
  initialValue?: string
  onChange?: (color: string) => void
  disabled?: boolean
  // the name read for each color, the color itself by default
  getLabel?: (color: string) => string
  className?: string
}

type NativeAttrs = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  keyof Props | 'defaultValue'
>
export type ColorSwatchPickerProps = Props & NativeAttrs

const ColorSwatchPickerComponent = React.forwardRef<
  HTMLDivElement,
  ColorSwatchPickerProps
>(
  (
    {
      colors,
      value: customValue,
      initialValue,
      onChange,
      disabled = false,
      getLabel = (color) => color,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const [value, setValue] = useUncontrolled<string | undefined>({
      value: customValue,
      defaultValue: initialValue,
      onChange: onChange as (color: string | undefined) => void
    })
    return (
      <div
        role="group"
        {...props}
        ref={ref}
        className={useClasses(styles.swatches, className)}
        style={
          {
            '--picker-border': theme.palette.border,
            '--picker-bg': theme.palette.background,
            '--picker-focus': theme.palette.primary,
            '--picker-swatch-ring': theme.palette.foreground,
            fontSize: SCALES.font(0.875),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            disabled={disabled}
            aria-label={getLabel(color)}
            aria-pressed={color === value}
            className={joinClasses(styles.swatch, {
              [styles.active]: color === value
            })}
            style={{ backgroundColor: color }}
            onClick={() => setValue(color)}
          />
        ))}
      </div>
    )
  }
)

ColorSwatchPickerComponent.displayName = 'BolioUIColorSwatchPicker'
const ColorSwatchPicker = withScale(ColorSwatchPickerComponent)
export default ColorSwatchPicker
