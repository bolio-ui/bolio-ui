import React, { useId, useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './ChatListView.module.css'

export interface ChatListItem {
  id: string
  title: string
  // a line under the title, such as the last message
  description?: string
  // when it happened, already formatted
  time?: string
  // items with the same group sit under one heading, such as Today
  group?: string
}

interface Props {
  items: ChatListItem[]
  // the open conversation, to control it
  value?: string
  initialValue?: string
  onChange?: (id: string) => void
  // shows a delete button on each item
  onDelete?: (id: string) => void
  deleteLabel?: string
  // the name of the list, read by screen readers
  label?: string
  emptyLabel?: React.ReactNode
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLElement>, keyof Props>
export type ChatListViewProps = Props & NativeAttrs

const ChatListViewComponent = React.forwardRef<HTMLElement, ChatListViewProps>(
  (
    {
      items,
      value: customValue,
      initialValue,
      onChange,
      onDelete,
      deleteLabel = 'Delete',
      label = 'Conversations',
      emptyLabel = 'No conversations yet. Start one and it shows up here.',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const id = useId()
    const [selfValue, setSelfValue] = useState(initialValue)
    const value = customValue !== undefined ? customValue : selfValue

    // the groups in the order they first appear
    const groups: Array<{ name?: string; list: ChatListItem[] }> = []
    items.forEach((item) => {
      const group = groups.find((g) => g.name === item.group)
      if (group) group.list.push(item)
      else groups.push({ name: item.group, list: [item] })
    })

    const pick = (next: string) => {
      if (customValue === undefined) setSelfValue(next)
      if (onChange) onChange(next)
    }

    return (
      <nav
        ref={ref}
        aria-label={label}
        className={useClasses(styles.list, className)}
        {...props}
        style={
          {
            '--chat-list-color': theme.palette.foreground,
            '--chat-list-muted': theme.palette.accents_5,
            '--chat-list-hover': theme.palette.accents_1,
            '--chat-list-active': theme.palette.accents_2,
            '--chat-list-focus': theme.palette.primary,
            '--chat-list-radius': theme.layout.radius,
            width: SCALES.width(1, '100%'),
            fontSize: SCALES.font(0.875),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        {items.length === 0 && <p className={styles.empty}>{emptyLabel}</p>}
        {groups.map((group, index) => (
          <div key={group.name || index} className={styles.group}>
            {group.name && (
              <div id={`${id}-group-${index}`} className={styles.heading}>
                {group.name}
              </div>
            )}
            <ul
              className={styles.items}
              aria-labelledby={group.name ? `${id}-group-${index}` : undefined}
            >
              {group.list.map((item) => (
                <li key={item.id} className={styles.row}>
                  <button
                    type="button"
                    className={styles.item}
                    aria-current={item.id === value ? 'page' : undefined}
                    onClick={() => pick(item.id)}
                  >
                    <span className={styles.top}>
                      <span className={styles.title}>{item.title}</span>
                      {item.time && (
                        <span className={styles.time}>{item.time}</span>
                      )}
                    </span>
                    {item.description && (
                      <span className={styles.description}>
                        {item.description}
                      </span>
                    )}
                  </button>
                  {onDelete && (
                    <button
                      type="button"
                      className={styles.delete}
                      aria-label={`${deleteLabel} ${item.title}`}
                      onClick={() => onDelete(item.id)}
                    >
                      <svg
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
                        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                      </svg>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    )
  }
)

ChatListViewComponent.displayName = 'BolioUIChatListView'
const ChatListView = withScale(ChatListViewComponent)
export default ChatListView
