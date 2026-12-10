import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { BolioUIProvider, Code, ModelSelector, Reasoning, Terminal } from '..'

// useClipboard copies the text of a hidden element with execCommand
const mockCopy = () => {
  const copied: string[] = []
  document.execCommand = jest.fn((command: string) => {
    if (command === 'copy')
      copied.push(document.getSelection()?.toString() ?? '')
    return true
  })
  return copied
}

const draw = (node: React.ReactElement) =>
  render(<BolioUIProvider>{node}</BolioUIProvider>)

describe('<Reasoning />', () => {
  it('stays open while streaming and closes once it ends', () => {
    const { rerender } = draw(<Reasoning streaming>Looking at plans</Reasoning>)
    const trigger = screen.getByRole('button', { name: 'Thinking' })
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    rerender(
      <BolioUIProvider>
        <Reasoning duration={1}>Looking at plans</Reasoning>
      </BolioUIProvider>
    )
    const done = screen.getByRole('button', { name: 'Thought for 1 second' })
    expect(done).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Looking at plans')).not.toBeVisible()
    fireEvent.click(done)
    expect(screen.getByText('Looking at plans')).toBeVisible()
    expect(done).toHaveAttribute('aria-controls')
  })
})

describe('<Terminal />', () => {
  it('prompts the commands and copies only them', () => {
    const copied = mockCopy()
    draw(
      <Terminal
        copyable
        prompt=">"
        lines={[
          { type: 'command', text: 'yarn build' },
          { text: 'Compiled' },
          { type: 'error', text: 'Missing env' },
          { type: 'command', text: 'yarn start' }
        ]}
      />
    )
    const log = screen.getByRole('log')
    expect(log).toHaveTextContent('> yarn build')
    expect(screen.getByText('Missing env')).toHaveAttribute(
      'data-type',
      'error'
    )
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy commands' }))
    })
    expect(copied).toEqual(['yarn build\nyarn start'])
  })
})

describe('<Code copyable />', () => {
  it('copies the text of the block', () => {
    const copied = mockCopy()
    draw(
      <Code block copyable name="index.ts">
        const answer = 42
      </Code>
    )
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    })
    expect(copied).toEqual(['const answer = 42'])
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()
  })
})

describe('<ModelSelector />', () => {
  it('lists the models under their provider', () => {
    const onChange = jest.fn()
    draw(
      <ModelSelector
        onChange={onChange}
        models={[
          {
            value: 'fast',
            label: 'Fast',
            description: 'Quick',
            provider: 'Acme'
          },
          { value: 'local', label: 'Local' }
        ]}
      />
    )
    expect(screen.getByText('Choose a model')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('combobox', { name: 'Model' }))
    expect(screen.getByText('Acme')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('option', { name: /Fast/ }))
    expect(onChange).toHaveBeenCalledWith('fast')
  })
})
