import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useUncontrolled from '../use-uncontrolled'
import styles from '../ColorPicker/ColorPicker.module.css'

interface Props {
  // the opacity, from 0 to 1
  value?: number
  initialValue?: number
  onChange?: (alpha: number) => void
  // the color the bar fades to, any CSS color
  color?: string
  disabled?: boolean
  // accessible name
  label?: string
  className?: string
}

type NativeAttrs = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  keyof Props | 'type' | 'min' | 'max' | 'defaultValue'
>
export type AlphaSliderProps = Props & NativeAttrs

const AlphaSliderComponent = React.forwardRef<
  HTMLInputElement,
  AlphaSliderProps
>(
  (
    {
      value: customValue,
      initialValue = 1,
      onChange,
      color = '#000000',
      disabled = false,
      label = 'Opacity',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const [value, setValue] = useUncontrolled<number>({
      value: customValue,
      defaultValue: initialValue,
      onChange
    })
    const percent = Math.round(value * 100)
    return (
      <input
        {...props}
        ref={ref}
        type="range"
        min={0}
        max={100}
        step={1}
        value={percent}
        disabled={disabled}
        aria-label={label}
        aria-valuetext={`${percent}%`}
        className={useClasses(styles.alpha, className)}
        style={
          {
            '--picker-alpha-color': color,
            '--picker-focus': theme.palette.primary,
            width: SCALES.width(1, '15em'),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
        onChange={(event) => setValue(Number(event.target.value) / 100)}
      />
    )
  }
)

AlphaSliderComponent.displayName = 'BolioUIAlphaSlider'
const AlphaSlider = withScale(AlphaSliderComponent)
export default AlphaSlider
