import React, { useEffect, useId, useRef, useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './Reasoning.module.css'

interface Props {
  // the model is still thinking: the block stays open and the label moves
  streaming?: boolean
  // seconds the model thought, shown once it is done
  duration?: number
  // open at the start; while streaming it is always open
  initialOpen?: boolean
  streamingLabel?: string
  // the label when done, from the duration
  doneLabel?: (duration?: number) => string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type ReasoningProps = Props & NativeAttrs

const defaultDoneLabel = (duration?: number) =>
  duration === undefined
    ? 'Reasoning'
    : `Thought for ${duration} ${duration === 1 ? 'second' : 'seconds'}`

const ReasoningComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<ReasoningProps>
>(
  (
    {
      streaming = false,
      duration,
      initialOpen = false,
      streamingLabel = 'Thinking',
      doneLabel = defaultDoneLabel,
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const id = useId()
    const [open, setOpen] = useState(initialOpen || streaming)
    const wasStreaming = useRef(streaming)

    // opens when the thinking starts and closes once when it ends, so the
    // answer gets the space
    useEffect(() => {
      if (streaming && !wasStreaming.current) setOpen(true)
      if (!streaming && wasStreaming.current) setOpen(false)
      wasStreaming.current = streaming
    }, [streaming])

    const shown = open || streaming

    return (
      <div
        ref={ref}
        className={useClasses(styles.reasoning, className)}
        {...props}
        style={
          {
            '--reasoning-muted': theme.palette.accents_5,
            '--reasoning-color': theme.palette.foreground,
            '--reasoning-line': theme.palette.border,
            '--reasoning-focus': theme.palette.primary,
            fontSize: SCALES.font(0.875),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        <button
          type="button"
          className={styles.trigger}
          aria-expanded={shown}
          aria-controls={`${id}-content`}
          data-streaming={streaming || undefined}
          onClick={() => setOpen(!shown)}
        >
          <span className={styles.label}>
            {streaming ? streamingLabel : doneLabel(duration)}
          </span>
          <svg
            className={styles.chevron}
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div
          id={`${id}-content`}
          className={styles.content}
          hidden={!shown}
          aria-busy={streaming || undefined}
        >
          {children}
        </div>
      </div>
    )
  }
)

ReasoningComponent.displayName = 'BolioUIReasoning'
const Reasoning = withScale(ReasoningComponent)
export default Reasoning
