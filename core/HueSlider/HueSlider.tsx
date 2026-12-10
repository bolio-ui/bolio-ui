import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useUncontrolled from '../use-uncontrolled'
import styles from '../ColorPicker/ColorPicker.module.css'

interface Props {
  // from 0 to 360
  value?: number
  initialValue?: number
  onChange?: (hue: number) => void
  disabled?: boolean
  // accessible name
  label?: string
  className?: string
}

type NativeAttrs = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  keyof Props | 'type' | 'min' | 'max' | 'defaultValue'
>
export type HueSliderProps = Props & NativeAttrs

const HueSliderComponent = React.forwardRef<HTMLInputElement, HueSliderProps>(
  (
    {
      value: customValue,
      initialValue = 0,
      onChange,
      disabled = false,
      label = 'Hue',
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
    return (
      <input
        {...props}
        ref={ref}
        type="range"
        min={0}
        max={360}
        step={1}
        value={Math.round(value)}
        disabled={disabled}
        aria-label={label}
        aria-valuetext={`${Math.round(value)} degrees`}
        className={useClasses(styles.hue, className)}
        style={
          {
            '--picker-focus': theme.palette.primary,
            width: SCALES.width(1, '15em'),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
        onChange={(event) => setValue(Number(event.target.value))}
      />
    )
  }
)

HueSliderComponent.displayName = 'BolioUIHueSlider'
const HueSlider = withScale(HueSliderComponent)
export default HueSlider
