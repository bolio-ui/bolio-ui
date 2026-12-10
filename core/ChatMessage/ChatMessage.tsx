import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import Button from '../Button'
import CopyButton from '../CopyButton'
import styles from './ChatMessage.module.css'

export type ChatMessageRole = 'user' | 'assistant'

interface Props {
  // a message of the user sits at the end in a bubble; the assistant at the start
  role?: ChatMessageRole
  // before the message, such as an Avatar
  avatar?: React.ReactNode
  // the answer is still coming: three dots take the place of the content
  loading?: boolean
  // the text the copy button puts in the clipboard. Without it, no copy button.
  copyValue?: string
  // shows the button to ask for another answer
  onRegenerate?: () => void
  copyLabel?: string
  copiedLabel?: string
  regenerateLabel?: string
  loadingLabel?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type ChatMessageProps = Props & NativeAttrs

const ChatMessageComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<ChatMessageProps>
>(
  (
    {
      role = 'assistant',
      avatar,
      loading = false,
      copyValue,
      onRegenerate,
      copyLabel = 'Copy',
      copiedLabel = 'Copied',
      regenerateLabel = 'Try again',
      loadingLabel = 'Writing an answer',
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const showActions =
      role === 'assistant' && !loading && (copyValue || onRegenerate)

    const messageStyle = {
      '--chat-font-size': SCALES.font(0.875),
      '--chat-color': theme.palette.foreground,
      '--chat-user-color': theme.palette.background,
      '--chat-user-bg': theme.palette.foreground,
      '--chat-radius': theme.layout.radius,
      width: SCALES.width(1, '100%'),
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    return (
      <div
        {...props}
        ref={ref}
        aria-busy={loading || undefined}
        className={useClasses(styles.message, className, {
          [styles.user]: role === 'user'
        })}
        style={messageStyle}
      >
        {avatar}
        <div className={styles.body}>
          <div className={styles.content}>
            {loading ? (
              <span
                className={styles.dots}
                role="status"
                aria-label={loadingLabel}
              >
                <span />
                <span />
                <span />
              </span>
            ) : (
              children
            )}
          </div>
          {showActions && (
            <div className={styles.actions}>
              {copyValue && (
                <CopyButton value={copyValue}>
                  {({ copied, copy }) => (
                    <Button auto subtle scale={0.6} onClick={copy}>
                      {copied ? copiedLabel : copyLabel}
                    </Button>
                  )}
                </CopyButton>
              )}
              {onRegenerate && (
                <Button auto subtle scale={0.6} onClick={onRegenerate}>
                  {regenerateLabel}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }
)

ChatMessageComponent.displayName = 'BolioUIChatMessage'
const ChatMessage = withScale(ChatMessageComponent)
export default ChatMessage
