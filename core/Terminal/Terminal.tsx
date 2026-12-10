import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import CopyButton from '../CopyButton'
import styles from './Terminal.module.css'

export interface TerminalLine {
  // a command gets the prompt, an error the error color
  type?: 'command' | 'output' | 'error'
  text: string
}

interface Props {
  lines: TerminalLine[]
  // the text in the bar on top, such as the folder
  title?: string
  // shown before each command
  prompt?: string
  // a blinking caret after the last line, while a command runs
  streaming?: boolean
  // a button that copies the commands, one per line
  copyable?: boolean
  copyLabel?: string
  copiedLabel?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type TerminalProps = Props & NativeAttrs

const TerminalComponent = React.forwardRef<HTMLDivElement, TerminalProps>(
  (
    {
      lines,
      title,
      prompt = '$',
      streaming = false,
      copyable = false,
      copyLabel = 'Copy commands',
      copiedLabel = 'Copied',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const commands = lines
      .filter((line) => line.type === 'command')
      .map((line) => line.text)
      .join('\n')

    return (
      <div
        ref={ref}
        className={useClasses(styles.terminal, className)}
        {...props}
        style={
          {
            '--terminal-bg': theme.palette.foreground,
            '--terminal-color': theme.palette.background,
            '--terminal-muted': theme.palette.accents_4,
            '--terminal-prompt': theme.palette.success,
            '--terminal-error': theme.palette.error,
            '--terminal-focus': theme.palette.primary,
            '--terminal-radius': theme.layout.radius,
            '--terminal-font': theme.font.mono,
            fontSize: SCALES.font(0.8125),
            width: SCALES.width(1, '100%'),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        {(title || copyable) && (
          <div className={styles.bar}>
            <span className={styles.title}>{title}</span>
            {copyable && commands && (
              <CopyButton value={commands}>
                {({ copied, copy }) => (
                  <button type="button" className={styles.copy} onClick={copy}>
                    {copied ? copiedLabel : copyLabel}
                  </button>
                )}
              </CopyButton>
            )}
          </div>
        )}
        <pre
          className={styles.body}
          role="log"
          aria-live="polite"
          aria-busy={streaming || undefined}
          tabIndex={0}
        >
          {lines.map((line, index) => (
            <span
              key={index}
              className={styles.line}
              data-type={line.type ?? 'output'}
            >
              {line.type === 'command' && (
                <span className={styles.prompt} aria-hidden="true">
                  {prompt}{' '}
                </span>
              )}
              {line.text}
              {streaming && index === lines.length - 1 && (
                <span className={styles.caret} aria-hidden="true" />
              )}
            </span>
          ))}
        </pre>
      </div>
    )
  }
)

TerminalComponent.displayName = 'BolioUITerminal'
const Terminal = withScale(TerminalComponent)
export default Terminal
