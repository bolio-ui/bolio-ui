import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './ActionBar.module.css'

interface Props {
  // how many items are selected; the bar shows only with one or more
  count: number
  countLabel?: (count: number) => React.ReactNode
  // shows a button that clears the selection
  onClear?: () => void
  clearLabel?: string
  // the name of the toolbar, read by screen readers
  label?: string
  // floats at the bottom of the window; off, it sits where it is placed
  fixed?: boolean
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type ActionBarProps = Props & NativeAttrs

const ActionBarComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<ActionBarProps>
>(
  (
    {
      count,
      countLabel = (n) => `${n} selected`,
      onClear,
      clearLabel = 'Clear selection',
      label = 'Selection actions',
      fixed = true,
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const classes = useClasses(styles.bar, { [styles.fixed]: fixed }, className)
    if (count < 1) return null

    return (
      <div
        ref={ref}
        role="toolbar"
        aria-label={label}
        className={classes}
        {...props}
        style={
          {
            '--action-bar-color': theme.palette.foreground,
            '--action-bar-muted': theme.palette.accents_5,
            '--action-bar-bg': theme.palette.background,
            '--action-bar-border': theme.palette.border,
            '--action-bar-hover': theme.palette.accents_2,
            '--action-bar-focus': theme.palette.primary,
            '--action-bar-shadow': theme.expressiveness.shadowMedium,
            '--action-bar-radius': theme.layout.radius,
            fontSize: SCALES.font(0.875),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        <span className={styles.count} role="status">
          {countLabel(count)}
        </span>
        {onClear && (
          <button
            type="button"
            className={styles.clear}
            aria-label={clearLabel}
            onClick={onClear}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
        {React.Children.count(children) > 0 && (
          <span className={styles.divider} aria-hidden="true" />
        )}
        <div className={styles.actions}>{children}</div>
      </div>
    )
  }
)

ActionBarComponent.displayName = 'BolioUIActionBar'
const ActionBar = withScale(ActionBarComponent)
export default ActionBar
