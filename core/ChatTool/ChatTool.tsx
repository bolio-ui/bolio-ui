import React, { useId, useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './ChatTool.module.css'

export type ChatToolState = 'pending' | 'running' | 'done' | 'error'

export interface ChatToolLabels {
  pending: string
  running: string
  done: string
  error: string
  input: string
  output: string
}

const defaultLabels: ChatToolLabels = {
  pending: 'Waiting',
  running: 'Running',
  done: 'Done',
  error: 'Failed',
  input: 'Input',
  output: 'Output'
}

interface Props {
  // the name of the tool the model called
  name: string
  state?: ChatToolState
  // the arguments of the call, shown as JSON
  input?: unknown
  // the result: text and elements as they are, anything else as JSON
  output?: unknown
  initialOpen?: boolean
  labels?: Partial<ChatToolLabels>
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type ChatToolProps = Props & NativeAttrs

const asCode = (value: unknown) =>
  typeof value === 'string' ? value : JSON.stringify(value, null, 2)

const ChatToolComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<ChatToolProps>
>(
  (
    {
      name,
      state = 'done',
      input,
      output,
      initialOpen = false,
      labels: customLabels,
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
    const [open, setOpen] = useState(initialOpen)
    const labels = { ...defaultLabels, ...customLabels }
    const palette = theme.palette
    const stateColor = {
      pending: palette.accents_5,
      running: palette.primary,
      done: palette.success,
      error: palette.error
    }[state]

    return (
      <div
        ref={ref}
        className={useClasses(styles.tool, className)}
        {...props}
        style={
          {
            '--tool-color': palette.foreground,
            '--tool-muted': palette.accents_5,
            '--tool-border': palette.border,
            '--tool-bg': palette.accents_1,
            '--tool-state': stateColor,
            '--tool-focus': palette.primary,
            '--tool-radius': theme.layout.radius,
            '--tool-mono': theme.font.mono,
            fontSize: SCALES.font(0.875),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        <button
          type="button"
          className={styles.header}
          aria-expanded={open}
          aria-controls={`${id}-details`}
          onClick={() => setOpen(!open)}
        >
          <span className={styles.dot} data-state={state} aria-hidden="true" />
          <span className={styles.name}>{name}</span>
          <span className={styles.state}>{labels[state]}</span>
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
        <div id={`${id}-details`} className={styles.details} hidden={!open}>
          {input !== undefined && (
            <div className={styles.section}>
              <div className={styles.title}>{labels.input}</div>
              <pre className={styles.code}>{asCode(input)}</pre>
            </div>
          )}
          {output !== undefined && (
            <div className={styles.section}>
              <div className={styles.title}>{labels.output}</div>
              {React.isValidElement(output) ? (
                output
              ) : (
                <pre className={styles.code}>{asCode(output)}</pre>
              )}
            </div>
          )}
          {children}
        </div>
      </div>
    )
  }
)

ChatToolComponent.displayName = 'BolioUIChatTool'
const ChatTool = withScale(ChatToolComponent)
export default ChatTool
