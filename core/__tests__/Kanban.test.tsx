import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { BolioUIProvider, Kanban } from '..'
import type { KanbanColumn } from '..'

const columns = (): KanbanColumn[] => [
  {
    id: 'todo',
    title: 'To do',
    cards: [
      { id: 'a', content: 'Card A' },
      { id: 'b', content: 'Card B' }
    ]
  },
  { id: 'done', title: 'Done', cards: [] }
]

const draw = (node: React.ReactElement) =>
  render(<BolioUIProvider>{node}</BolioUIProvider>)

const ids = (call: KanbanColumn[]) =>
  call.map((column) => column.cards.map((card) => card.id).join(''))

describe('<Kanban />', () => {
  it('lists the cards by column and shows the empty text', () => {
    draw(<Kanban initialValue={columns()} emptyText="Nothing here" />)
    expect(screen.getByRole('region', { name: 'To do' })).toBeInTheDocument()
    expect(screen.getByText('Card A')).toBeInTheDocument()
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
  })

  it('moves a picked card with the arrow keys and keeps the focus on it', () => {
    const onChange = jest.fn()
    draw(<Kanban initialValue={columns()} onChange={onChange} />)
    const card = screen.getByText('Card A')
    fireEvent.keyDown(card, { key: 'ArrowDown' })
    expect(onChange).not.toHaveBeenCalled()

    fireEvent.keyDown(card, { key: ' ' })
    expect(screen.getByRole('status')).toHaveTextContent('Picked up')
    fireEvent.keyDown(card, { key: 'ArrowDown' })
    expect(ids(onChange.mock.calls[0][0])).toEqual(['ba', ''])
    fireEvent.keyDown(screen.getByText('Card A'), { key: 'ArrowRight' })
    expect(ids(onChange.mock.calls[1][0])).toEqual(['b', 'a'])
    expect(screen.getByText('Card A')).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Moved to Done, position 1 of 1'
    )
  })

  it('drops a dragged card at the place of the pointer', () => {
    const onChange = jest.fn()
    draw(<Kanban initialValue={columns()} onChange={onChange} />)
    const dataTransfer = { setData: jest.fn(), effectAllowed: '' }
    fireEvent.dragStart(screen.getByText('Card A'), { dataTransfer })
    const lists = screen.getAllByRole('list')
    fireEvent.dragOver(lists[1])
    fireEvent.drop(lists[1], { clientY: 0 })
    expect(ids(onChange.mock.calls[0][0])).toEqual(['b', 'a'])
  })

  it('follows the value when controlled', () => {
    const onChange = jest.fn()
    draw(<Kanban value={columns()} onChange={onChange} />)
    const card = screen.getByText('Card A')
    fireEvent.keyDown(card, { key: ' ' })
    fireEvent.keyDown(card, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Card A')
  })
})
