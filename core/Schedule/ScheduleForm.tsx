import React, { useState } from 'react'
import Modal from '../Modal'
import Field from '../Field'
import Input from '../Input'
import NativeSelect from '../NativeSelect'
import Checkbox from '../Checkbox'
import { addDays, startOfDay } from '../Calendar/date-utils'
import type { ScheduleResource } from './schedule-utils'
import styles from './Schedule.module.css'

export interface ScheduleDraft {
  start: Date
  end: Date
  allDay: boolean
  resourceId?: string | number
}

// what onEventCreate gets: the event without an id, which your data gives it
export interface ScheduleNewEvent {
  title: string
  start: Date
  end: Date
  allDay?: boolean
  resourceId?: string | number
}

export interface ScheduleFormLabels {
  newEvent: string
  eventTitle: string
  eventTitlePlaceholder: string
  date: string
  starts: string
  ends: string
  resource: string
  allDay: string
  create: string
  cancel: string
  // shown when the end is not after the start
  endBeforeStart: string
}

interface Props {
  draft: ScheduleDraft | null
  resources: ScheduleResource[]
  labels: ScheduleFormLabels
  onCancel: () => void
  onCreate: (event: ScheduleNewEvent) => void
}

const pad = (value: number) => String(value).padStart(2, '0')
const dateValue = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
const timeValue = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`
const at = (day: string, time: string) => {
  const [year, month, date] = day.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(year, month - 1, date, hours, minutes)
}

// The fields start from the draft each time it opens, so the form is keyed by
// the draft below
const FormFields: React.FC<
  Omit<Props, 'draft'> & { draft: ScheduleDraft; visible: boolean }
> = ({ draft, visible, resources, labels, onCancel, onCreate }) => {
  const [title, setTitle] = useState('')
  const [day, setDay] = useState(dateValue(draft.start))
  const [from, setFrom] = useState(timeValue(draft.start))
  const [to, setTo] = useState(
    // a range that ends at midnight ends at 23:59 of the same day
    draft.end.getDate() !== draft.start.getDate() && !draft.allDay
      ? '23:59'
      : timeValue(draft.end)
  )
  const [allDay, setAllDay] = useState(draft.allDay)
  const [resourceId, setResourceId] = useState(
    draft.resourceId !== undefined
      ? String(draft.resourceId)
      : resources.length > 0
        ? String(resources[0].id)
        : ''
  )

  const badRange = !allDay && Boolean(day) && to <= from
  const ready = title.trim() !== '' && Boolean(day) && !badRange

  const create = () => {
    if (!ready) return
    const resource = resources.find((item) => String(item.id) === resourceId)
    const start = allDay ? startOfDay(at(day, '00:00')) : at(day, from)
    onCreate({
      title: title.trim(),
      start,
      end: allDay ? addDays(start, 1) : at(day, to),
      ...(allDay ? { allDay: true } : {}),
      ...(resource ? { resourceId: resource.id } : {})
    })
  }

  // Modal finds its actions among its direct children
  return (
    <Modal visible={visible} onClose={onCancel} w="26em">
      <Modal.Title>{labels.newEvent}</Modal.Title>
      <Modal.Content>
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault()
            create()
          }}
        >
          <Field label={labels.eventTitle} required>
            <Input
              w="100%"
              value={title}
              placeholder={labels.eventTitlePlaceholder}
              autoFocus
              onChange={(event) => setTitle(event.target.value)}
            />
          </Field>
          <Field label={labels.date}>
            <Input
              w="100%"
              htmlType="date"
              value={day}
              onChange={(event) => setDay(event.target.value)}
            />
          </Field>
          <Checkbox
            checked={allDay}
            onChange={(event) => setAllDay(event.target.checked)}
          >
            {labels.allDay}
          </Checkbox>
          {!allDay && (
            <div className={styles.formRow}>
              <Field label={labels.starts}>
                <Input
                  w="100%"
                  htmlType="time"
                  value={from}
                  onChange={(event) => setFrom(event.target.value)}
                />
              </Field>
              <Field
                label={labels.ends}
                error={badRange ? labels.endBeforeStart : undefined}
              >
                <Input
                  w="100%"
                  htmlType="time"
                  value={to}
                  onChange={(event) => setTo(event.target.value)}
                />
              </Field>
            </div>
          )}
          {resources.length > 0 && (
            <Field label={labels.resource}>
              <NativeSelect
                w="100%"
                value={resourceId}
                onChange={(event) => setResourceId(event.target.value)}
              >
                {resources.map((resource) => (
                  <option key={resource.id} value={String(resource.id)}>
                    {resource.title}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          )}
          {/* Enter in a field submits the form */}
          <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
        </form>
      </Modal.Content>
      <Modal.Action passive onClick={onCancel}>
        {labels.cancel}
      </Modal.Action>
      <Modal.Action disabled={!ready} onClick={create}>
        {labels.create}
      </Modal.Action>
    </Modal>
  )
}

// keeps the last draft while the modal fades out
const ScheduleForm: React.FC<Props> = ({ draft, ...props }) => {
  const [last, setLast] = useState(draft)
  if (draft && draft !== last) setLast(draft)
  if (!last) return null
  return (
    <FormFields
      key={`${last.start.getTime()}-${last.end.getTime()}-${last.resourceId}`}
      {...props}
      draft={last}
      visible={Boolean(draft)}
    />
  )
}

export default ScheduleForm
