import React, { useEffect, useMemo, useRef, useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses, { joinClasses } from '../use-classes'
import {
  addDays,
  addMonths,
  isSameDay,
  startOfDay
} from '../Calendar/date-utils'
import {
  byStart,
  expandRecurring,
  isAllDay,
  layoutColumns,
  minutesOf,
  overlapsDay,
  segmentOn,
  startOfWeek
} from './schedule-utils'
import type { ScheduleEvent, ScheduleResource } from './schedule-utils'
import useGridFocus from './use-grid-focus'
import styles from './Schedule.module.css'

export type ScheduleView = 'day' | 'week' | 'month' | 'agenda' | 'year'

export interface ScheduleLabels {
  today: string
  previous: string
  next: string
  view: string
  day: string
  week: string
  month: string
  agenda: string
  year: string
  allDay: string
  // shown by the agenda view when the month has no events
  noEvents: string
  // the count of events of a month, read by the year view
  events: (count: number) => string
  // the text of the "+N more" button of a month day
  more: (count: number) => string
}

const defaultLabels: ScheduleLabels = {
  today: 'Today',
  previous: 'Previous',
  next: 'Next',
  view: 'View',
  day: 'Day',
  week: 'Week',
  month: 'Month',
  agenda: 'Agenda',
  year: 'Year',
  allDay: 'All day',
  noEvents: 'No events this month',
  events: (count) => (count === 1 ? '1 event' : `${count} events`),
  more: (count) => `+${count} more`
}

interface Props {
  events?: ScheduleEvent[]
  // the day view gives each one its own column
  resources?: ScheduleResource[]
  view?: ScheduleView
  initialView?: ScheduleView
  onViewChange?: (view: ScheduleView) => void
  date?: Date
  initialDate?: Date
  onDateChange?: (date: Date) => void
  views?: ScheduleView[]
  locale?: string
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  startHour?: number
  endHour?: number
  slotHeight?: number
  intervalMinutes?: number
  height?: number
  startScrollHour?: number
  maxEventsPerDay?: number
  withCurrentTimeIndicator?: boolean
  getNow?: () => Date
  labels?: Partial<ScheduleLabels>
  onEventClick?: (event: ScheduleEvent) => void
  onSlotClick?: (start: Date, end: Date, resourceId?: string | number) => void
  onDayClick?: (date: Date) => void
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type ScheduleProps = Props & NativeAttrs

const MIN_EVENT_HEIGHT = 20

const ScheduleComponent = React.forwardRef<HTMLDivElement, ScheduleProps>(
  (
    {
      events = [],
      resources = [],
      view: customView,
      initialView = 'week',
      onViewChange,
      date: customDate,
      initialDate,
      onDateChange,
      views = ['day', 'week', 'month'],
      locale = 'en-US',
      weekStartsOn = 0,
      startHour = 0,
      endHour = 24,
      slotHeight = 48,
      intervalMinutes = 60,
      height = 600,
      startScrollHour = 7,
      maxEventsPerDay = 3,
      withCurrentTimeIndicator = true,
      getNow,
      labels: customLabels,
      onEventClick,
      onSlotClick,
      onDayClick,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const labels = { ...defaultLabels, ...customLabels }

    const [selfView, setSelfView] = useState<ScheduleView>(initialView)
    const [selfDate, setSelfDate] = useState(() =>
      startOfDay(initialDate || (getNow ? getNow() : new Date()))
    )
    const view = customView || selfView
    const date = startOfDay(customDate || selfDate)

    const changeView = (next: ScheduleView) => {
      if (!customView) setSelfView(next)
      if (onViewChange) onViewChange(next)
    }
    const changeDate = (next: Date) => {
      const day = startOfDay(next)
      if (!customDate) setSelfDate(day)
      if (onDateChange) onDateChange(day)
    }

    const [now, setNow] = useState(() => (getNow ? getNow() : new Date()))
    useEffect(() => {
      if (!withCurrentTimeIndicator) return
      const timer = setInterval(
        () => setNow(getNow ? getNow() : new Date()),
        60000
      )
      return () => clearInterval(timer)
    }, [withCurrentTimeIndicator, getNow])

    const formats = useMemo(
      () => ({
        long: new Intl.DateTimeFormat(locale, {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
        weekdayLong: new Intl.DateTimeFormat(locale, { weekday: 'long' }),
        month: new Intl.DateTimeFormat(locale, {
          month: 'long',
          year: 'numeric'
        }),
        monthName: new Intl.DateTimeFormat(locale, { month: 'long' }),
        short: new Intl.DateTimeFormat(locale, {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        time: new Intl.DateTimeFormat(locale, {
          hour: 'numeric',
          minute: '2-digit'
        }),
        hour: new Intl.DateTimeFormat(locale, { hour: 'numeric' })
      }),
      [locale]
    )

    // The days each view lays out
    const days = useMemo(() => {
      if (view === 'agenda' || view === 'year') return []
      if (view === 'day') return [date]
      if (view === 'week') {
        const first = startOfWeek(date, weekStartsOn)
        return Array.from({ length: 7 }, (_, i) => addDays(first, i))
      }
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
      const first = startOfWeek(monthStart, weekStartsOn)
      const length = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0
      ).getDate()
      const offset = (monthStart.getDay() - weekStartsOn + 7) % 7
      return Array.from(
        { length: Math.ceil((offset + length) / 7) * 7 },
        (_, i) => addDays(first, i)
      )
    }, [view, date, weekStartsOn])

    const title =
      view === 'day'
        ? formats.long.format(date)
        : view === 'year'
          ? String(date.getFullYear())
          : view === 'month' || view === 'agenda'
            ? formats.month.format(date)
            : (() => {
                const range = formats.short as Intl.DateTimeFormat & {
                  formatRange?: (a: Date, b: Date) => string
                }
                const [first, last] = [days[0], days[days.length - 1]]
                return range.formatRange
                  ? range.formatRange(first, last)
                  : `${formats.short.format(first)} – ${formats.short.format(last)}`
              })()

    const step = (direction: 1 | -1) =>
      changeDate(
        view === 'year'
          ? addMonths(date, direction * 12)
          : view === 'month' || view === 'agenda'
            ? addMonths(date, direction)
            : addDays(date, direction * (view === 'week' ? 7 : 1))
      )

    const openDay = (day: Date) => {
      changeDate(day)
      changeView('day')
      if (onDayClick) onDayClick(day)
    }

    // only the occurrences of repeating events that the view shows
    const [rangeStart, rangeEnd] =
      view === 'year'
        ? [
            new Date(date.getFullYear(), 0, 1),
            new Date(date.getFullYear() + 1, 0, 1)
          ]
        : view === 'agenda'
          ? [
              new Date(date.getFullYear(), date.getMonth(), 1),
              new Date(date.getFullYear(), date.getMonth() + 1, 1)
            ]
          : [days[0], addDays(days[days.length - 1], 1)]
    const fromTime = rangeStart.getTime()
    const toTime = rangeEnd.getTime()
    const sorted = useMemo(
      () =>
        expandRecurring(events, new Date(fromTime), new Date(toTime)).sort(
          byStart
        ),
      [events, fromTime, toTime]
    )
    const keyOf = (event: ScheduleEvent) =>
      event.recurrence ? `${event.id}-${event.start.getTime()}` : event.id
    const colorOf = (event: ScheduleEvent) =>
      event.color ||
      (resources.find((resource) => resource.id === event.resourceId) || {})
        .color
    const timeRange = (event: ScheduleEvent) =>
      isAllDay(event)
        ? labels.allDay
        : `${formats.time.format(event.start)} – ${formats.time.format(event.end)}`
    const eventLabel = (event: ScheduleEvent) =>
      `${event.title}, ${timeRange(event)}`

    const palette = theme.palette
    const rootStyle = {
      '--schedule-slot-height': `${slotHeight}px`,
      '--schedule-columns':
        view === 'month'
          ? 7
          : view === 'day' && resources.length > 0
            ? resources.length
            : days.length,
      '--schedule-bg': palette.background,
      '--schedule-text-color': palette.foreground,
      '--schedule-muted-color': palette.accents_5,
      '--schedule-border-color': palette.border,
      '--schedule-hover-bg': palette.accents_2,
      '--schedule-today-bg': palette.primary,
      '--schedule-focus-color': palette.primary,
      '--schedule-now-color': palette.error,
      '--schedule-event-color': palette.primary,
      '--schedule-radius': theme.layout.radius,
      width: SCALES.width(1, '100%'),
      padding: `${SCALES.pt(0)} ${SCALES.pr(0)} ${SCALES.pb(0)} ${SCALES.pl(0)}`,
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    const chip = (event: ScheduleEvent, compact = false) => (
      <button
        key={keyOf(event)}
        type="button"
        className={joinClasses(styles.event, { [styles.compact]: compact })}
        style={
          colorOf(event)
            ? ({
                '--schedule-event-color': colorOf(event)
              } as React.CSSProperties)
            : undefined
        }
        aria-label={eventLabel(event)}
        onClick={() => onEventClick && onEventClick(event)}
      >
        {compact && !isAllDay(event) && (
          <span className={styles.time}>
            {formats.time.format(event.start)}
          </span>
        )}
        <span className={styles.name}>{event.title}</span>
      </button>
    )

    // ---- the time grid, for the day and week views
    const hours = Array.from(
      { length: endHour - startHour },
      (_, i) => startHour + i
    )
    const totalHeight = (endHour - startHour) * slotHeight
    const slotsPerDay = Math.floor(
      ((endHour - startHour) * 60) / intervalMinutes
    )
    // the day view with resources has a column per resource, any other time
    // view a column per day
    const columns: Array<{ day: Date; resource?: ScheduleResource }> =
      view === 'day' && resources.length > 0
        ? resources.map((resource) => ({ day: date, resource }))
        : days.map((day) => ({ day }))
    const inColumn = (
      event: ScheduleEvent,
      column: { day: Date; resource?: ScheduleResource }
    ) =>
      overlapsDay(event, column.day) &&
      (!column.resource || event.resourceId === column.resource.id)
    const columnLabel = (column: { day: Date; resource?: ScheduleResource }) =>
      column.resource
        ? `${column.resource.title}, ${formats.long.format(column.day)}`
        : formats.long.format(column.day)
    const slotGrid = useGridFocus(slotsPerDay, columns.length, 'column')
    const dayGrid = useGridFocus(Math.ceil(days.length / 7), 7, 'row')
    const body = useRef<HTMLDivElement>(null)

    useEffect(() => {
      if (view === 'month' || !body.current) return
      body.current.scrollTop = Math.max(
        0,
        (startScrollHour - startHour) * slotHeight
      )
    }, [view, startScrollHour, startHour, slotHeight])

    const allDayByDay = columns.map((column) =>
      sorted.filter((event) => isAllDay(event) && inColumn(event, column))
    )
    const hasAllDay = allDayByDay.some((list) => list.length > 0)

    const renderTimeGrid = () => (
      <>
        <div className={styles.head}>
          <div className={styles.corner} />
          {columns.map(({ day, resource }) =>
            resource ? (
              <div key={resource.id} className={styles.dayHead}>
                <span className={styles.resource}>{resource.title}</span>
              </div>
            ) : (
              <div
                key={day.getTime()}
                className={joinClasses(styles.dayHead, {
                  [styles.today]: isSameDay(day, now)
                })}
              >
                <span className={styles.weekday}>
                  {formats.weekday.format(day)}
                </span>
                <button
                  type="button"
                  className={styles.dayNumber}
                  aria-label={formats.long.format(day)}
                  aria-current={isSameDay(day, now) ? 'date' : undefined}
                  onClick={() => openDay(day)}
                >
                  {day.getDate()}
                </button>
              </div>
            )
          )}
        </div>
        {hasAllDay && (
          <div className={styles.allDay}>
            <div className={styles.corner}>{labels.allDay}</div>
            {columns.map((column, index) => (
              <div
                key={
                  column.resource ? column.resource.id : column.day.getTime()
                }
                className={styles.allDayCell}
              >
                {allDayByDay[index].map((event) => chip(event))}
              </div>
            ))}
          </div>
        )}
        <div ref={body} className={styles.body} style={{ height }}>
          <div className={styles.timeline} style={{ height: totalHeight }}>
            <div className={styles.hours} aria-hidden="true">
              {hours.map((hour) => (
                <div
                  key={hour}
                  className={styles.hour}
                  style={{ top: (hour - startHour) * slotHeight }}
                >
                  {hour > startHour &&
                    formats.hour.format(new Date(2000, 0, 1, hour))}
                </div>
              ))}
            </div>
            {columns.map((column, columnIndex) => {
              const { day, resource } = column
              const timed = sorted.filter(
                (event) => !isAllDay(event) && inColumn(event, column)
              )
              const segments = timed
                .map((event) => ({ event, ...segmentOn(event, day) }))
                .filter(
                  (item) =>
                    item.end > startHour * 60 && item.start < endHour * 60
                )
              const layout = layoutColumns(segments)
              return (
                <div
                  key={resource ? resource.id : day.getTime()}
                  className={styles.column}
                  role="group"
                  aria-label={columnLabel(column)}
                >
                  {onSlotClick &&
                    Array.from({ length: slotsPerDay }, (_, slot) => {
                      const from = startHour * 60 + slot * intervalMinutes
                      const start = new Date(
                        day.getFullYear(),
                        day.getMonth(),
                        day.getDate(),
                        0,
                        from
                      )
                      const end = new Date(
                        start.getTime() + intervalMinutes * 60000
                      )
                      return (
                        <button
                          key={slot}
                          ref={slotGrid.register(slot, columnIndex)}
                          type="button"
                          className={styles.slot}
                          style={{
                            top: ((slot * intervalMinutes) / 60) * slotHeight,
                            height: (intervalMinutes / 60) * slotHeight
                          }}
                          tabIndex={slotGrid.tabIndex(slot, columnIndex)}
                          aria-label={`${columnLabel(column)}, ${formats.time.format(start)}`}
                          onFocus={slotGrid.onFocus(slot, columnIndex)}
                          onKeyDown={slotGrid.onKeyDown(slot, columnIndex)}
                          onClick={() =>
                            resource
                              ? onSlotClick(start, end, resource.id)
                              : onSlotClick(start, end)
                          }
                        />
                      )
                    })}
                  {segments.map((item, index) => {
                    const top = Math.max(item.start - startHour * 60, 0)
                    const bottom =
                      Math.min(item.end, endHour * 60) - startHour * 60
                    const slot = layout[index]
                    const color = colorOf(item.event)
                    return (
                      <button
                        key={keyOf(item.event)}
                        type="button"
                        className={styles.block}
                        style={
                          {
                            top: (top / 60) * slotHeight,
                            height: Math.max(
                              ((bottom - top) / 60) * slotHeight,
                              MIN_EVENT_HEIGHT
                            ),
                            insetInlineStart: `${(slot.column / slot.columns) * 100}%`,
                            width: `${100 / slot.columns}%`,
                            ...(color
                              ? { '--schedule-event-color': color }
                              : {})
                          } as React.CSSProperties
                        }
                        aria-label={eventLabel(item.event)}
                        onClick={() => onEventClick && onEventClick(item.event)}
                      >
                        <span className={styles.name}>{item.event.title}</span>
                        <span className={styles.range}>
                          {formats.time.format(item.event.start)}
                        </span>
                      </button>
                    )
                  })}
                  {withCurrentTimeIndicator &&
                    isSameDay(day, now) &&
                    minutesOf(now) >= startHour * 60 &&
                    minutesOf(now) < endHour * 60 && (
                      <div
                        className={styles.now}
                        data-testid="schedule-now"
                        style={{
                          top:
                            ((minutesOf(now) - startHour * 60) / 60) *
                            slotHeight
                        }}
                        aria-hidden="true"
                      />
                    )}
                </div>
              )
            })}
          </div>
        </div>
      </>
    )

    // ---- the month grid
    const weeks = Array.from({ length: days.length / 7 }, (_, row) =>
      days.slice(row * 7, row * 7 + 7)
    )
    const renderMonth = () => (
      <table className={styles.month} aria-label={title}>
        <thead>
          <tr>
            {days.slice(0, 7).map((day) => (
              <th
                key={day.getTime()}
                scope="col"
                className={styles.weekdayHead}
              >
                <abbr title={formats.weekdayLong.format(day)}>
                  {formats.weekday.format(day)}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, row) => (
            <tr key={row}>
              {week.map((day, col) => {
                const list = sorted.filter((event) => overlapsDay(event, day))
                const shown = list.slice(0, maxEventsPerDay)
                const hidden = list.length - shown.length
                return (
                  <td
                    key={day.getTime()}
                    className={joinClasses(styles.cell, {
                      [styles.outside]: day.getMonth() !== date.getMonth()
                    })}
                  >
                    <button
                      ref={dayGrid.register(row, col)}
                      type="button"
                      className={joinClasses(styles.dayNumber, {
                        [styles.today]: isSameDay(day, now)
                      })}
                      tabIndex={dayGrid.tabIndex(row, col)}
                      aria-label={formats.long.format(day)}
                      aria-current={isSameDay(day, now) ? 'date' : undefined}
                      onFocus={dayGrid.onFocus(row, col)}
                      onKeyDown={dayGrid.onKeyDown(row, col)}
                      onClick={() => openDay(day)}
                    >
                      {day.getDate()}
                    </button>
                    <div className={styles.events}>
                      {shown.map((event) => chip(event, true))}
                      {hidden > 0 && (
                        <button
                          type="button"
                          className={styles.more}
                          onClick={() => openDay(day)}
                        >
                          {labels.more(hidden)}
                        </button>
                      )}
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    )

    // ---- the agenda: the events of the month, day by day
    const renderAgenda = () => {
      const last = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0
      ).getDate()
      const agendaDays = Array.from(
        { length: last },
        (_, i) => new Date(date.getFullYear(), date.getMonth(), i + 1)
      )
        .map((day) => ({
          day,
          list: sorted.filter((event) => overlapsDay(event, day))
        }))
        .filter((item) => item.list.length > 0)
      if (agendaDays.length === 0)
        return <p className={styles.agendaEmpty}>{labels.noEvents}</p>
      return (
        <div className={styles.agenda}>
          {agendaDays.map(({ day, list }) => (
            <section
              key={day.getTime()}
              className={styles.agendaDay}
              aria-label={formats.long.format(day)}
            >
              <button
                type="button"
                className={joinClasses(styles.agendaHeading, {
                  [styles.today]: isSameDay(day, now)
                })}
                aria-current={isSameDay(day, now) ? 'date' : undefined}
                onClick={() => openDay(day)}
              >
                <span className={styles.weekday}>
                  {formats.weekday.format(day)}
                </span>
                <span className={styles.agendaNumber}>{day.getDate()}</span>
              </button>
              <div className={styles.agendaEvents}>
                {list.map((event) => chip(event, true))}
              </div>
            </section>
          ))}
        </div>
      )
    }

    // ---- the year: a card for each month, with a dot on the days that have
    // events. The whole card is the button, so the keyboard visits 12 stops.
    const renderYear = () => (
      <div className={styles.yearGrid}>
        {Array.from({ length: 12 }, (_, month) => {
          const first = new Date(date.getFullYear(), month, 1)
          const length = new Date(date.getFullYear(), month + 1, 0).getDate()
          const offset = (first.getDay() - weekStartsOn + 7) % 7
          const next = new Date(date.getFullYear(), month + 1, 1)
          const count = sorted.filter(
            (event) =>
              event.start < next &&
              Math.max(+event.end, +event.start + 1) > +first
          ).length
          return (
            <button
              key={month}
              type="button"
              className={styles.yearCard}
              aria-label={`${formats.month.format(first)}, ${labels.events(count)}`}
              aria-current={
                now.getFullYear() === date.getFullYear() &&
                now.getMonth() === month
                  ? 'date'
                  : undefined
              }
              onClick={() => {
                changeDate(first)
                changeView('month')
              }}
            >
              <span className={styles.yearTitle}>
                {formats.monthName.format(first)}
              </span>
              <span className={styles.yearDays} aria-hidden="true">
                {Array.from({ length: offset }, (_, i) => (
                  <span key={`blank-${i}`} />
                ))}
                {Array.from({ length }, (_, i) => {
                  const day = new Date(date.getFullYear(), month, i + 1)
                  return (
                    <span
                      key={i}
                      className={joinClasses(styles.yearDay, {
                        [styles.yearBusy]: sorted.some((event) =>
                          overlapsDay(event, day)
                        ),
                        [styles.yearToday]: isSameDay(day, now)
                      })}
                    >
                      {i + 1}
                    </span>
                  )
                })}
              </span>
            </button>
          )
        })}
      </div>
    )

    return (
      <div
        ref={ref}
        className={useClasses(styles.schedule, className)}
        style={rootStyle}
        {...props}
      >
        <div className={styles.header}>
          <div className={styles.nav}>
            <button
              type="button"
              className={styles.control}
              aria-label={labels.previous}
              onClick={() => step(-1)}
            >
              ‹
            </button>
            <button
              type="button"
              className={styles.control}
              onClick={() => changeDate(getNow ? getNow() : new Date())}
            >
              {labels.today}
            </button>
            <button
              type="button"
              className={styles.control}
              aria-label={labels.next}
              onClick={() => step(1)}
            >
              ›
            </button>
          </div>
          <h2 className={styles.title} aria-live="polite">
            {title}
          </h2>
          {views.length > 1 && (
            <div role="group" aria-label={labels.view} className={styles.views}>
              {views.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={joinClasses(styles.control, {
                    [styles.active]: item === view
                  })}
                  aria-pressed={item === view}
                  onClick={() => changeView(item)}
                >
                  {labels[item]}
                </button>
              ))}
            </div>
          )}
        </div>
        {view === 'month'
          ? renderMonth()
          : view === 'agenda'
            ? renderAgenda()
            : view === 'year'
              ? renderYear()
              : renderTimeGrid()}
      </div>
    )
  }
)

ScheduleComponent.displayName = 'BolioUISchedule'
const Schedule = withScale(ScheduleComponent)
export default Schedule
