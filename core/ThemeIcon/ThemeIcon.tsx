import React from 'react'
import useTheme from '../use-theme'
import type { NormalTypes } from '../utils/prop-types'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import { getStatusColor } from '../Note/Note'
import styles from './ThemeIcon.module.css'

interface Props {
  type?: NormalTypes
  filled?: boolean
  light?: boolean
  subtle?: boolean
  // a circle instead of a rounded square
  rounded?: boolean
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLSpanElement>, keyof Props>
export type ThemeIconProps = Props & NativeAttrs

const ThemeIconComponent = React.forwardRef<
  HTMLSpanElement,
  React.PropsWithChildren<ThemeIconProps>
>(
  (
    {
      type = 'default',
      filled = false,
      light = false,
      subtle = false,
      rounded = false,
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const { color, borderColor, bgColor } = getStatusColor(
      type,
      { filled, light, subtle },
      theme
    )

    const iconStyle = {
      '--theme-icon-size': SCALES.height(2.25),
      '--theme-icon-color': color,
      '--theme-icon-border': borderColor,
      '--theme-icon-bg': bgColor,
      '--theme-icon-radius': rounded ? '50%' : theme.layout.radius,
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    return (
      <span
        ref={ref}
        className={useClasses(styles.icon, className)}
        {...props}
        style={iconStyle}
      >
        {children}
      </span>
    )
  }
)

ThemeIconComponent.displayName = 'BolioUIThemeIcon'
const ThemeIcon = withScale(ThemeIconComponent)
export default ThemeIcon
