import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './PromptSuggestion.module.css'

interface Props {
  suggestions: string[]
  // called with the suggestion that was picked
  onSelect?: (suggestion: string) => void
  // the name of the group, read by screen readers
  label?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type PromptSuggestionProps = Props & NativeAttrs

const PromptSuggestionComponent = React.forwardRef<
  HTMLDivElement,
  PromptSuggestionProps
>(
  (
    {
      suggestions,
      onSelect,
      label = 'Suggestions',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    return (
      <div
        ref={ref}
        role="group"
        aria-label={label}
        className={useClasses(styles.list, className)}
        {...props}
        style={
          {
            '--suggestion-color': theme.palette.foreground,
            '--suggestion-muted': theme.palette.accents_6,
            '--suggestion-border': theme.palette.border,
            '--suggestion-bg': theme.palette.background,
            '--suggestion-hover': theme.palette.accents_1,
            '--suggestion-focus': theme.palette.primary,
            '--suggestion-radius': theme.layout.radius,
            fontSize: SCALES.font(0.875),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            className={styles.chip}
            onClick={() => onSelect && onSelect(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
    )
  }
)

PromptSuggestionComponent.displayName = 'BolioUIPromptSuggestion'
const PromptSuggestion = withScale(PromptSuggestionComponent)
export default PromptSuggestion
