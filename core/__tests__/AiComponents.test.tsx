import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { BolioUIProvider, ChatMessage, PromptInput } from '..'

const draw = (node: React.ReactElement) =>
  render(<BolioUIProvider>{node}</BolioUIProvider>)

describe('<ChatMessage />', () => {
  it('shows the content, and the actions only for the assistant', () => {
    const onRegenerate = jest.fn()
    draw(
      <ChatMessage copyValue="text" onRegenerate={onRegenerate}>
        Hello
      </ChatMessage>
    )
    expect(screen.getByText('Hello')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRegenerate).toHaveBeenCalledTimes(1)
  })

  it('has no copy button without copyValue, nor for the user', () => {
    draw(
      <>
        <ChatMessage>Plain</ChatMessage>
        <ChatMessage role="user" copyValue="x" onRegenerate={() => {}}>
          Mine
        </ChatMessage>
      </>
    )
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows a named status instead of the content while loading', () => {
    draw(
      <ChatMessage loading copyValue="x">
        Hidden
      </ChatMessage>
    )
    expect(
      screen.getByRole('status', { name: 'Writing an answer' })
    ).toBeInTheDocument()
    expect(screen.queryByText('Hidden')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('<PromptInput />', () => {
  const field = () => screen.getByRole('textbox', { name: 'Message' })

  it('sends with Enter, clears, and breaks the line with Shift', () => {
    const onSubmit = jest.fn()
    draw(<PromptInput onSubmit={onSubmit} />)
    fireEvent.change(field(), { target: { value: '  Hi there ' } })
    fireEvent.keyDown(field(), { key: 'Enter', shiftKey: true })
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.keyDown(field(), { key: 'Enter' })
    expect(onSubmit).toHaveBeenCalledWith('Hi there')
    expect(field()).toHaveValue('')
  })

  it('ignores an empty message and disables the send button', () => {
    const onSubmit = jest.fn()
    draw(<PromptInput onSubmit={onSubmit} />)
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled()
    fireEvent.keyDown(field(), { key: 'Enter' })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('sends with the button', () => {
    const onSubmit = jest.fn()
    draw(<PromptInput initialValue="Go" onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSubmit).toHaveBeenCalledWith('Go')
  })

  it('shows a stop button while streaming and does not send', () => {
    const onSubmit = jest.fn()
    const onStop = jest.fn()
    draw(
      <PromptInput
        streaming
        initialValue="More"
        onSubmit={onSubmit}
        onStop={onStop}
      />
    )
    expect(screen.queryByRole('button', { name: 'Send' })).toBeNull()
    fireEvent.keyDown(field(), { key: 'Enter' })
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(onStop).toHaveBeenCalledTimes(1)
  })

  it('follows value when controlled', () => {
    const onChange = jest.fn()
    draw(<PromptInput value="Fixed" onChange={onChange} />)
    expect(field()).toHaveValue('Fixed')
    fireEvent.change(field(), { target: { value: 'Next' } })
    expect(onChange).toHaveBeenCalledWith('Next')
  })
})
