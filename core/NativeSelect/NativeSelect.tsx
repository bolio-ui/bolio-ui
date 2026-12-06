import React from 'react'
import useTheme from '../use-theme'
import { getColors } from '../Input/styles'
import type { NormalTypes } from '../utils/prop-types'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './NativeSelect.module.css'

interface Props {
  type?: NormalTypes
  error?: boolean
  rounded?: boolean
  filled?: boolean
  light?: boolean
  ghost?: boolean
  subtle?: boolean
  className?: string
}

type NativeAttrs = Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  keyof Props
>
export type NativeSelectProps = Props & NativeAttrs

const NativeSelectComponent = React.forwardRef<
  HTMLSelectElement,
  NativeSelectProps
>(
  (
    {
      type = 'default',
      error = false,
      rounded = false,
      filled = false,
      light = false,
      ghost = false,
      subtle = false,
      disabled = false,
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const colors = getColors(theme.palette, error ? 'error' : type, disabled, {
      filled,
      light,
      ghost,
      subtle
    })

    const rootStyle = {
      '--native-select-font-size': SCALES.font(0.875),
      '--native-select-height': SCALES.height(2.25),
      '--native-select-width': SCALES.width(1, '17.5em'),
      '--native-select-padding-top': SCALES.pt(0),
      '--native-select-padding-right': SCALES.pr(0),
      '--native-select-padding-bottom': SCALES.pb(0),
      '--native-select-padding-left': SCALES.pl(0),
      '--native-select-margin-top': SCALES.mt(0),
      '--native-select-margin-right': SCALES.mr(0),
      '--native-select-margin-bottom': SCALES.mb(0),
      '--native-select-margin-left': SCALES.ml(0),
      '--native-select-radius': rounded ? '25px' : theme.layout.radius,
      '--native-select-color': colors.color,
      '--native-select-bg': colors.bgColor,
      '--native-select-border': colors.borderColor,
      '--native-select-hover-bg': colors.hoverBgColor,
      '--native-select-hover-border': colors.hoverBorder,
      '--native-select-focus-border': colors.focusBorder,
      '--native-select-icon': colors.placeholderColor,
      ...style
    } as React.CSSProperties

    return (
      <div className={useClasses(styles.root, className)} style={rootStyle}>
        <select
          ref={ref}
          disabled={disabled}
          aria-invalid={error || undefined}
          className={styles.field}
          {...props}
        >
          {children}
        </select>
        <svg
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          width="1em"
          height="1em"
          className={styles.icon}
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
    )
  }
)

NativeSelectComponent.displayName = 'BolioUINativeSelect'
const NativeSelect = withScale(NativeSelectComponent)
export default NativeSelect
