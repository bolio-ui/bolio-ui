import React, { useEffect, useRef, useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './ChatConversation.module.css'

interface Props {
  // the name of the conversation, read by screen readers
  label?: string
  // the button that goes back to the last message
  scrollLabel?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type ChatConversationProps = Props & NativeAttrs

// how close to the end still counts as being at the end, in pixels
const SLACK = 24

const ChatConversationComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<ChatConversationProps>
>(
  (
    {
      label = 'Conversation',
      scrollLabel = 'Go to the last message',
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const scroller = useRef<HTMLDivElement>(null)
    const content = useRef<HTMLDivElement>(null)
    // follows new messages while the reader is at the end
    const stick = useRef(true)
    const [atEnd, setAtEnd] = useState(true)

    const toEnd = () => {
      const el = scroller.current
      if (el) el.scrollTop = el.scrollHeight
    }

    useEffect(() => {
      if (stick.current) toEnd()
    })

    // a message that grows while it streams changes no prop here
    useEffect(() => {
      if (typeof ResizeObserver === 'undefined' || !content.current) return
      const observer = new ResizeObserver(() => {
        if (stick.current) toEnd()
      })
      observer.observe(content.current)
      return () => observer.disconnect()
    }, [])

    const onScroll = () => {
      const el = scroller.current
      if (!el) return
      const end = el.scrollHeight - el.scrollTop - el.clientHeight <= SLACK
      stick.current = end
      setAtEnd(end)
    }

    return (
      <div
        ref={ref}
        className={useClasses(styles.conversation, className)}
        {...props}
        style={
          {
            '--conversation-bg': theme.palette.background,
            '--conversation-color': theme.palette.foreground,
            '--conversation-border': theme.palette.border,
            '--conversation-focus': theme.palette.primary,
            '--conversation-shadow': theme.expressiveness.shadowSmall,
            width: SCALES.width(1, '100%'),
            height: SCALES.height(1, '400px'),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        <div
          ref={scroller}
          role="log"
          aria-label={label}
          tabIndex={0}
          className={styles.scroller}
          onScroll={onScroll}
        >
          <div
            ref={content}
            className={styles.content}
            style={{
              padding: `${SCALES.pt(1)} ${SCALES.pr(1)} ${SCALES.pb(1)} ${SCALES.pl(1)}`
            }}
          >
            {children}
          </div>
        </div>
        {!atEnd && (
          <button
            type="button"
            className={styles.jump}
            aria-label={scrollLabel}
            onClick={() => {
              stick.current = true
              setAtEnd(true)
              toEnd()
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </button>
        )}
      </div>
    )
  }
)

ChatConversationComponent.displayName = 'BolioUIChatConversation'
const ChatConversation = withScale(ChatConversationComponent)
export default ChatConversation
