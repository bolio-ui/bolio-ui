import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BolioUIProvider, ActionBar, EmojiReactionButton, TrendChip } from '..'

const wrap = (ui: React.ReactElement) =>
  render(<BolioUIProvider>{ui}</BolioUIProvider>)

describe('<TrendChip />', () => {
  it('writes the change with its sign and points the arrow', () => {
    const { container, rerender } = wrap(<TrendChip value={12.5} />)
    expect(screen.getByText('+12.5%')).toBeTruthy()
    expect(container.firstChild).toHaveAttribute('data-direction', 'up')
    rerender(
      <BolioUIProvider>
        <TrendChip value={-3} />
      </BolioUIProvider>
    )
    expect(screen.getByText('−3%')).toBeTruthy()
    rerender(
      <BolioUIProvider>
        <TrendChip value={0} />
      </BolioUIProvider>
    )
    expect(container.querySelector('svg')).toBeNull()
  })

  it('colors a fall as good when inverted, and takes a format', () => {
    const { container } = wrap(
      <TrendChip value={-8} invert format={(v) => `${v} ms`} />
    )
    const chip = container.firstChild as HTMLElement
    expect(chip).toHaveTextContent('-8 ms')
    const normal = wrap(<TrendChip value={-8} />).container
      .firstChild as HTMLElement
    expect(chip.style.getPropertyValue('--trend-color')).not.toBe(
      normal.style.getPropertyValue('--trend-color')
    )
  })
})

describe('<ActionBar />', () => {
  it('shows only with a selection', () => {
    const { rerender } = wrap(<ActionBar count={0} />)
    expect(screen.queryByRole('toolbar')).toBeNull()
    rerender(
      <BolioUIProvider>
        <ActionBar count={2}>
          <button type="button">Archive</button>
        </ActionBar>
      </BolioUIProvider>
    )
    expect(
      screen.getByRole('toolbar', { name: 'Selection actions' })
    ).toBeTruthy()
    expect(screen.getByRole('status')).toHaveTextContent('2 selected')
    expect(screen.getByRole('button', { name: 'Archive' })).toBeTruthy()
  })

  it('clears the selection and takes its own count text', () => {
    const onClear = jest.fn()
    wrap(
      <ActionBar
        count={1}
        onClear={onClear}
        countLabel={(n) => `${n} file`}
        fixed={false}
      />
    )
    expect(screen.getByRole('status')).toHaveTextContent('1 file')
    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))
    expect(onClear).toHaveBeenCalled()
  })
})

describe('<EmojiReactionButton />', () => {
  it('is a toggle that reports the next state', () => {
    const onToggle = jest.fn()
    wrap(
      <EmojiReactionButton
        emoji="👍"
        count={3}
        label="Thumbs up"
        onToggle={onToggle}
      />
    )
    const button = screen.getByRole('button', { name: 'Thumbs up, 3' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(button)
    expect(onToggle).toHaveBeenCalledWith(true)
  })

  it('shows that the user reacted', () => {
    wrap(<EmojiReactionButton emoji="🎉" count={1} reacted />)
    expect(screen.getByRole('button', { name: '🎉 1' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })
})
