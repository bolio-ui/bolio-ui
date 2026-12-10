import React, { useLayoutEffect, useRef, useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useUncontrolled from '../use-uncontrolled'
import useRtl from '../utils/use-rtl'
import styles from './Kanban.module.css'

export interface KanbanCard {
  id: string
  content: React.ReactNode
}

export interface KanbanColumn {
  id: string
  title: React.ReactNode
  cards: KanbanCard[]
}

interface Props {
  // the columns with their cards, in order
  value?: KanbanColumn[]
  initialValue?: KanbanColumn[]
  // called with the new columns each time a card moves
  onChange?: (columns: KanbanColumn[]) => void
  // shown in a column with no cards
  emptyText?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type KanbanProps = Props & NativeAttrs

const titleText = (title: React.ReactNode) =>
  typeof title === 'string' ? title : ''

// the columns with the card moved to the index of the column, null if the card
// is not there
const moveCard = (
  columns: KanbanColumn[],
  cardId: string,
  columnId: string,
  index: number
): KanbanColumn[] | null => {
  const from = columns.find((column) =>
    column.cards.some((card) => card.id === cardId)
  )
  const card = from?.cards.find((item) => item.id === cardId)
  if (!from || !card || !columns.some((column) => column.id === columnId))
    return null
  const without = columns.map((column) => ({
    ...column,
    cards: column.cards.filter((item) => item.id !== cardId)
  }))
  return without.map((column) => {
    if (column.id !== columnId) return column
    const at = Math.min(Math.max(index, 0), column.cards.length)
    const cards = [...column.cards]
    cards.splice(at, 0, card)
    return { ...column, cards }
  })
}

const KanbanComponent = React.forwardRef<HTMLDivElement, KanbanProps>(
  (
    {
      value: customValue,
      initialValue,
      onChange,
      emptyText = 'No cards',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const root = useRef<HTMLDivElement | null>(null)
    const rtl = useRtl(root)
    const dragged = useRef<string | null>(null)
    const refocus = useRef<string | null>(null)
    const [overColumn, setOverColumn] = useState<string | null>(null)
    const [grabbed, setGrabbed] = useState<string | null>(null)
    const [announcement, setAnnouncement] = useState('')
    const [columns, setColumns] = useUncontrolled<KanbanColumn[]>({
      value: customValue,
      defaultValue: initialValue,
      finalValue: [],
      onChange
    })

    const setRefs = (element: HTMLDivElement | null) => {
      root.current = element
      if (typeof ref === 'function') ref(element)
      else if (ref) ref.current = element
    }

    // a card that changes column is a new element, so the focus is put back
    useLayoutEffect(() => {
      if (!refocus.current) return
      root.current
        ?.querySelector<HTMLElement>(`[data-kanban-card="${refocus.current}"]`)
        ?.focus()
      refocus.current = null
    })

    const place = (cardId: string, columnId: string, index: number) => {
      const next = moveCard(columns, cardId, columnId, index)
      if (!next) return
      setColumns(next)
      const column = next.find((item) => item.id === columnId)
      setAnnouncement(
        `Moved to ${titleText(column?.title) || columnId}, position ${
          Math.min(Math.max(index, 0), (column?.cards.length ?? 1) - 1) + 1
        } of ${column?.cards.length}`
      )
    }

    // the index the pointer is over: the first card that is lower than it
    const indexAt = (list: HTMLElement, clientY: number) => {
      const cards = Array.from(
        list.querySelectorAll<HTMLElement>('[data-kanban-card]')
      ).filter((element) => element.dataset.kanbanCard !== dragged.current)
      const at = cards.findIndex((element) => {
        const rect = element.getBoundingClientRect()
        return clientY < rect.top + rect.height / 2
      })
      return at < 0 ? cards.length : at
    }

    const keyDown = (
      event: React.KeyboardEvent<HTMLElement>,
      column: KanbanColumn,
      cardIndex: number,
      cardId: string
    ) => {
      if (event.target !== event.currentTarget) return
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault()
        setGrabbed(grabbed === cardId ? null : cardId)
        setAnnouncement(grabbed === cardId ? 'Dropped' : 'Picked up')
        return
      }
      if (grabbed !== cardId) return
      if (event.key === 'Escape') {
        setGrabbed(null)
        return
      }
      const side = rtl ? -1 : 1
      const columnIndex = columns.indexOf(column)
      const target: Record<string, [number, number]> = {
        ArrowUp: [columnIndex, cardIndex - 1],
        ArrowDown: [columnIndex, cardIndex + 1],
        ArrowRight: [columnIndex + side, cardIndex],
        ArrowLeft: [columnIndex - side, cardIndex]
      }
      const next = target[event.key]
      if (!next) return
      event.preventDefault()
      const destination = columns[next[0]]
      if (!destination) return
      if (next[0] === columnIndex && !column.cards[next[1]]) return
      refocus.current = cardId
      place(cardId, destination.id, next[1])
    }

    const rootStyle = {
      '--kanban-column': theme.palette.accents_1,
      '--kanban-card': theme.palette.background,
      '--kanban-line': theme.palette.border,
      '--kanban-muted': theme.palette.accents_5,
      '--kanban-over': theme.palette.success,
      '--kanban-radius': theme.layout.radius,
      width: SCALES.width(1, '100%'),
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    return (
      <div
        {...props}
        ref={setRefs}
        className={useClasses(styles.kanban, className)}
        style={rootStyle}
      >
        {columns.map((column) => (
          <section
            key={column.id}
            className={styles.column}
            aria-label={titleText(column.title) || undefined}
            data-over={overColumn === column.id || undefined}
          >
            <h4 className={styles.title}>
              {column.title}
              <span className={styles.count}>{column.cards.length}</span>
            </h4>
            <ul
              className={styles.list}
              onDragOver={(event) => {
                if (!dragged.current) return
                event.preventDefault()
                setOverColumn(column.id)
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node))
                  setOverColumn(null)
              }}
              onDrop={(event) => {
                if (!dragged.current) return
                event.preventDefault()
                place(
                  dragged.current,
                  column.id,
                  indexAt(event.currentTarget, event.clientY)
                )
                dragged.current = null
                setOverColumn(null)
              }}
            >
              {column.cards.map((card, cardIndex) => (
                <li
                  key={card.id}
                  className={styles.card}
                  data-kanban-card={card.id}
                  data-grabbed={grabbed === card.id || undefined}
                  draggable
                  tabIndex={0}
                  onKeyDown={(event) =>
                    keyDown(event, column, cardIndex, card.id)
                  }
                  onBlur={() => grabbed === card.id && setGrabbed(null)}
                  onDragStart={(event) => {
                    dragged.current = card.id
                    event.dataTransfer.effectAllowed = 'move'
                    event.dataTransfer.setData('text/plain', card.id)
                  }}
                  onDragEnd={() => {
                    dragged.current = null
                    setOverColumn(null)
                  }}
                >
                  {card.content}
                </li>
              ))}
              {column.cards.length === 0 && (
                <li className={styles.empty}>{emptyText}</li>
              )}
            </ul>
          </section>
        ))}
        <span className={styles.live} role="status" aria-live="polite">
          {announcement}
        </span>
      </div>
    )
  }
)

KanbanComponent.displayName = 'BolioUIKanban'
const Kanban = withScale(KanbanComponent)
export default Kanban
