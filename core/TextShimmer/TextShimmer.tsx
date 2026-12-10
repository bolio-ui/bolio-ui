import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './TextShimmer.module.css'

interface Props {
  // seconds of one sweep of the light
  duration?: number
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLSpanElement>, keyof Props>
export type TextShimmerProps = Props & NativeAttrs

const TextShimmerComponent = React.forwardRef<
  HTMLSpanElement,
  React.PropsWithChildren<TextShimmerProps>
>(({ duration = 2, className = '', style, children, ...props }, ref) => {
  const theme = useTheme()
  const { SCALES } = useScale()
  return (
    <span
      ref={ref}
      className={useClasses(styles.shimmer, className)}
      {...props}
      style={
        {
          '--shimmer-muted': theme.palette.accents_5,
          '--shimmer-color': theme.palette.foreground,
          '--shimmer-duration': `${duration}s`,
          fontSize: SCALES.font(1, 'inherit'),
          margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
          ...style
        } as React.CSSProperties
      }
    >
      {children}
    </span>
  )
})

TextShimmerComponent.displayName = 'BolioUITextShimmer'
const TextShimmer = withScale(TextShimmerComponent)
export default TextShimmer
