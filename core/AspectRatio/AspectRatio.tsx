import React from 'react'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './AspectRatio.module.css'

interface Props {
  // width divided by height, 16 / 9 for a wide frame
  ratio?: number
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type AspectRatioProps = Props & NativeAttrs

const AspectRatioComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<AspectRatioProps>
>(({ ratio = 1, className = '', style, children, ...props }, ref) => {
  const { SCALES } = useScale()
  const frameStyle = {
    '--aspect-ratio': ratio,
    width: SCALES.width(1, '100%'),
    margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
    ...style
  } as React.CSSProperties

  return (
    <div
      ref={ref}
      className={useClasses(styles.frame, className)}
      {...props}
      style={frameStyle}
    >
      {children}
    </div>
  )
})

AspectRatioComponent.displayName = 'BolioUIAspectRatio'
const AspectRatio = withScale(AspectRatioComponent)
export default AspectRatio
