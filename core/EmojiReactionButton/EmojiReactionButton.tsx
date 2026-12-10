import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './EmojiReactionButton.module.css'

interface Props {
  emoji: string
  count?: number
  // the user is among the people who reacted
  reacted?: boolean
  // called with the next state when clicked
  onToggle?: (reacted: boolean) => void
  // the name of the reaction, such as "thumbs up", read by screen readers
  label?: string
  className?: string
}

type NativeAttrs = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  keyof Props
>
export type EmojiReactionButtonProps = Props & NativeAttrs

const EmojiReactionButtonComponent = React.forwardRef<
  HTMLButtonElement,
  EmojiReactionButtonProps
>(
  (
    {
      emoji,
      count,
      reacted = false,
      onToggle,
      label,
      className = '',
      style,
      onClick,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const palette = theme.palette
    return (
      <button
        ref={ref}
        type="button"
        aria-pressed={reacted}
        aria-label={
          label
            ? count !== undefined
              ? `${label}, ${count}`
              : label
            : undefined
        }
        className={useClasses(styles.reaction, className)}
        onClick={(event) => {
          if (onClick) onClick(event)
          if (onToggle) onToggle(!reacted)
        }}
        {...props}
        style={
          {
            '--reaction-color': palette.accents_6,
            '--reaction-bg': palette.background,
            '--reaction-border': palette.border,
            '--reaction-hover': palette.accents_1,
            '--reaction-on-color': palette.primaryDark,
            '--reaction-on-bg': palette.primaryLight,
            '--reaction-on-border': palette.primaryLighter,
            '--reaction-focus': palette.primary,
            fontSize: SCALES.font(0.8125),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        <span className={styles.emoji} aria-hidden={label ? true : undefined}>
          {emoji}
        </span>
        {count !== undefined && (
          <span className={styles.count} aria-hidden={label ? true : undefined}>
            {count}
          </span>
        )}
      </button>
    )
  }
)

EmojiReactionButtonComponent.displayName = 'BolioUIEmojiReactionButton'
const EmojiReactionButton = withScale(EmojiReactionButtonComponent)
export default EmojiReactionButton
