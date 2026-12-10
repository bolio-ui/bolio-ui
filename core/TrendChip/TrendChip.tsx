import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './TrendChip.module.css'

interface Props {
  // the change, such as 12.5 for a rise of 12.5%
  value: number
  // a fall is good, such as for costs or errors
  invert?: boolean
  // turns the value into the text shown; a percent with its sign by default
  format?: (value: number) => string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLSpanElement>, keyof Props>
export type TrendChipProps = Props & NativeAttrs

const defaultFormat = (value: number) =>
  `${value > 0 ? '+' : value < 0 ? '\u2212' : ''}${Math.abs(value)}%`

const TrendChipComponent = React.forwardRef<HTMLSpanElement, TrendChipProps>(
  (
    {
      value,
      invert = false,
      format = defaultFormat,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const palette = theme.palette
    const direction = value > 0 ? 'up' : value < 0 ? 'down' : 'flat'
    const good = direction === 'flat' ? null : (direction === 'up') !== invert
    const [color, bg] =
      good === null
        ? [palette.accents_6, palette.accents_2]
        : good
          ? [palette.successDark, palette.successLight]
          : [palette.errorDark, palette.errorLight]

    return (
      <span
        ref={ref}
        className={useClasses(styles.chip, className)}
        data-direction={direction}
        {...props}
        style={
          {
            '--trend-color': color,
            '--trend-bg': bg,
            fontSize: SCALES.font(0.75),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        {direction !== 'flat' && (
          <svg
            className={styles.arrow}
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        )}
        {format(value)}
      </span>
    )
  }
)

TrendChipComponent.displayName = 'BolioUITrendChip'
const TrendChip = withScale(TrendChipComponent)
export default TrendChip
