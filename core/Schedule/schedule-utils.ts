import { addDays, isSameDay, startOfDay } from '../Calendar/date-utils'

export interface ScheduleRecurrence {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  // repeats every this many days, weeks, months or years, 1 by default
  interval?: number
  // the weekdays of a weekly rule, 0 for Sunday; the start's weekday when missing
  weekdays?: number[]
  // the last day an occurrence can start on
  until?: Date
  // the most occurrences, the first one included
  count?: number
  // the days with no occurrence
  exclude?: Date[]
}

export interface ScheduleResource {
  id: string | number
  title: string
  // the color of its events that have none of their own
  color?: string
}

export interface ScheduleEvent {
  id: string | number
  title: string
  start: Date
  end: Date
  // any CSS color, the theme primary when missing
  color?: string
  allDay?: boolean
  // repeats the event; each occurrence keeps the id and moves start and end
  recurrence?: ScheduleRecurrence
  // the resource column it goes in, in the day view with resources
  resourceId?: string | number
  // your own data, handed back by the callbacks
  payload?: unknown
}

export const startOfWeek = (date: Date, weekStartsOn: number) =>
  addDays(startOfDay(date), -((date.getDay() - weekStartsOn + 7) % 7))

export const minutesOf = (date: Date) =>
  date.getHours() * 60 + date.getMinutes()

// Whether any part of the event falls on that day. An event with no length
// belongs to the day it starts on.
export const overlapsDay = (event: ScheduleEvent, day: Date) => {
  const from = startOfDay(day).getTime()
  const to = addDays(day, 1).getTime()
  const start = event.start.getTime()
  const end = event.end.getTime()
  if (end <= start) return start >= from && start < to
  return start < to && end > from
}

// The part of an event inside one day, in minutes from midnight
export const segmentOn = (event: ScheduleEvent, day: Date) => {
  const from = startOfDay(day).getTime()
  const to = addDays(day, 1).getTime()
  const start = Math.max(event.start.getTime(), from)
  const end = Math.min(Math.max(event.end.getTime(), event.start.getTime()), to)
  return {
    start: Math.round((start - from) / 60000),
    end: Math.round((end - from) / 60000)
  }
}

// An event that fills whole days goes in the all-day row, not the grid
export const isAllDay = (event: ScheduleEvent) =>
  Boolean(event.allDay) ||
  event.end.getTime() - event.start.getTime() >= 24 * 60 * 60 * 1000

export const byStart = (a: ScheduleEvent, b: ScheduleEvent) =>
  a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime()

export interface Slot {
  column: number
  columns: number
}

// Events that overlap share the width of the day: each takes a column, and
// every event of a group of overlaps is as wide as the group has columns.
export const layoutColumns = (
  items: Array<{ start: number; end: number }>
): Slot[] => {
  const order = items
    .map((_, index) => index)
    .sort(
      (a, b) => items[a].start - items[b].start || items[b].end - items[a].end
    )
  const result: Slot[] = items.map(() => ({ column: 0, columns: 1 }))
  let group: number[] = []
  let groupEnd = -Infinity
  let ends: number[] = []

  const close = () => {
    group.forEach((index) => {
      result[index].columns = ends.length
    })
    group = []
    ends = []
    groupEnd = -Infinity
  }

  order.forEach((index) => {
    const item = items[index]
    if (item.start >= groupEnd) close()
    let column = ends.findIndex((end) => end <= item.start)
    if (column < 0) {
      column = ends.length
      ends.push(item.end)
    } else ends[column] = item.end
    result[index].column = column
    group.push(index)
    groupEnd = Math.max(groupEnd, item.end)
  })
  close()
  return result
}

// The occurrences of the events that touch [from, to). An event without a
// rule passes as it is.
export const expandRecurring = (
  events: ScheduleEvent[],
  from: Date,
  to: Date
): ScheduleEvent[] => {
  const result: ScheduleEvent[] = []
  events.forEach((event) => {
    const rule = event.recurrence
    if (!rule) {
      result.push(event)
      return
    }
    const first = event.start
    const length = event.end.getTime() - first.getTime()
    const interval = Math.max(1, Math.floor(rule.interval || 1))
    const limit = rule.until
      ? addDays(startOfDay(rule.until), 1).getTime()
      : Infinity
    const at = (days: number, months = 0) =>
      new Date(
        first.getFullYear(),
        first.getMonth() + months,
        first.getDate() + days,
        first.getHours(),
        first.getMinutes(),
        first.getSeconds()
      )
    const weekdays =
      rule.frequency === 'weekly' && rule.weekdays && rule.weekdays.length
        ? [...rule.weekdays].sort((a, b) => a - b)
        : [first.getDay()]

    let found = 0
    // returns false once the rule has nothing more to give
    const take = (start: Date) => {
      if (start.getTime() >= to.getTime() || start.getTime() >= limit)
        return false
      if (rule.count !== undefined && found >= rule.count) return false
      found += 1
      const skipped = (rule.exclude || []).some((day) => isSameDay(day, start))
      const end = new Date(start.getTime() + length)
      if (!skipped && Math.max(end.getTime(), start.getTime() + 1) > +from)
        result.push({ ...event, start, end })
      return true
    }

    for (let step = 0; ; step += interval) {
      if (rule.frequency === 'daily') {
        if (!take(at(step))) break
      } else if (rule.frequency === 'weekly') {
        const weekStart = step * 7 - first.getDay()
        const starts = weekdays
          .map((weekday) => at(weekStart + weekday))
          .filter((start) => start >= first)
        if (starts.length && !starts.every(take)) break
      } else {
        const months = rule.frequency === 'monthly' ? step : step * 12
        const start = at(0, months)
        // the 31st or the 29th of February is missing in some months
        if (start.getDate() !== first.getDate()) {
          if (start.getTime() >= to.getTime()) break
          continue
        }
        if (!take(start)) break
      }
    }
  })
  return result
}
