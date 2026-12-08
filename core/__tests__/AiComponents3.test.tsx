import React from 'react'
import { render, screen, fireEvent, within } from '@testing-library/react'
import {
  BolioUIProvider,
  ApprovalCard,
  ChatAttachment,
  ChatConversation,
  ChatListView,
  ChatSource,
  ChatTool,
  PromptSuggestion,
  TextShimmer
} from '..'
import { formatBytes } from '../ChatAttachment/ChatAttachment'

const wrap = (ui: React.ReactElement) =>
  render(<BolioUIProvider>{ui}</BolioUIProvider>)

describe('<PromptSuggestion />', () => {
  it('reports the suggestion that is picked', () => {
    const onSelect = jest.fn()
    wrap(
      <PromptSuggestion
        suggestions={['Summarize', 'Translate']}
        onSelect={onSelect}
      />
    )
    expect(screen.getByRole('group', { name: 'Suggestions' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Translate' }))
    expect(onSelect).toHaveBeenCalledWith('Translate')
  })
})

describe('<ChatSource />', () => {
  it('links to the source in a new tab, named by its site', () => {
    wrap(<ChatSource index={2} href="https://www.example.com/a" />)
    const link = screen.getByRole('link', { name: '2 example.com' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('takes a title', () => {
    wrap(<ChatSource href="https://example.com" title="Pricing" />)
    expect(screen.getByRole('link', { name: 'Pricing' })).toBeTruthy()
  })
})

describe('<ChatAttachment />', () => {
  it('formats sizes', () => {
    expect(formatBytes(500)).toBe('500 B')
    expect(formatBytes(2048)).toBe('2 KB')
    expect(formatBytes(1572864)).toBe('1.5 MB')
  })

  it('shows the name, type and size, and removes the file', () => {
    const onRemove = jest.fn()
    wrap(<ChatAttachment name="report.pdf" size={2048} onRemove={onRemove} />)
    expect(screen.getByText('PDF · 2 KB')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Remove report.pdf' }))
    expect(onRemove).toHaveBeenCalled()
  })

  it('tells when it is uploading', () => {
    const { container } = wrap(<ChatAttachment name="a.png" loading />)
    expect(screen.getByText('Uploading')).toBeTruthy()
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy()
  })
})

describe('<ChatTool />', () => {
  it('opens to show the input and the output', () => {
    wrap(
      <ChatTool
        name="get_weather"
        state="running"
        input={{ city: 'Lisbon' }}
        output="21 degrees"
      />
    )
    const header = screen.getByRole('button', { name: /get_weather/ })
    expect(header).toHaveTextContent('Running')
    expect(header).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(header)
    expect(header).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/"city": "Lisbon"/)).toBeVisible()
    expect(screen.getByText('21 degrees')).toBeVisible()
  })

  it('renders an element output as it is', () => {
    wrap(
      <ChatTool name="chart" initialOpen output={<strong>A chart</strong>} />
    )
    expect(screen.getByText('A chart').tagName).toBe('STRONG')
  })
})

describe('<ApprovalCard />', () => {
  it('asks for a choice and reports it', () => {
    const onApprove = jest.fn()
    const onReject = jest.fn()
    wrap(
      <ApprovalCard
        title="Delete 3 files"
        onApprove={onApprove}
        onReject={onReject}
      />
    )
    const card = screen.getByRole('group', { name: 'Delete 3 files' })
    fireEvent.click(within(card).getByRole('button', { name: 'Approve' }))
    fireEvent.click(within(card).getByRole('button', { name: 'Deny' }))
    expect(onApprove).toHaveBeenCalled()
    expect(onReject).toHaveBeenCalled()
  })

  it('shows the result in place of the buttons', () => {
    wrap(<ApprovalCard title="Delete" status="rejected" />)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Denied')
  })
})

describe('<TextShimmer />', () => {
  it('keeps the text readable', () => {
    wrap(<TextShimmer duration={3}>Thinking</TextShimmer>)
    expect(
      screen.getByText('Thinking').style.getPropertyValue('--shimmer-duration')
    ).toBe('3s')
  })
})

describe('<ChatConversation />', () => {
  it('is a log that follows new messages, with a way back to the end', () => {
    const { rerender } = wrap(
      <ChatConversation>
        <p>One</p>
      </ChatConversation>
    )
    const log = screen.getByRole('log', { name: 'Conversation' })
    Object.defineProperty(log, 'scrollHeight', {
      configurable: true,
      value: 1000
    })
    Object.defineProperty(log, 'clientHeight', {
      configurable: true,
      value: 200
    })
    rerender(
      <BolioUIProvider>
        <ChatConversation>
          <p>One</p>
          <p>Two</p>
        </ChatConversation>
      </BolioUIProvider>
    )
    expect(log.scrollTop).toBe(1000)

    // the reader scrolls up: new messages no longer pull the view
    log.scrollTop = 100
    fireEvent.scroll(log)
    const jump = screen.getByRole('button', { name: 'Go to the last message' })
    rerender(
      <BolioUIProvider>
        <ChatConversation>
          <p>One</p>
          <p>Two</p>
          <p>Three</p>
        </ChatConversation>
      </BolioUIProvider>
    )
    expect(log.scrollTop).toBe(100)
    fireEvent.click(jump)
    expect(log.scrollTop).toBe(1000)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('<ChatListView />', () => {
  const items = [
    { id: '1', title: 'Pricing', time: '10:24', group: 'Today' },
    { id: '2', title: 'Invoices', group: 'Today' },
    { id: '3', title: 'Onboarding', group: 'This week' }
  ]

  it('groups the conversations and marks the open one', () => {
    const onChange = jest.fn()
    wrap(<ChatListView items={items} initialValue="1" onChange={onChange} />)
    const today = screen.getByRole('list', { name: 'Today' })
    expect(within(today).getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('button', { name: /Pricing/ })).toHaveAttribute(
      'aria-current',
      'page'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Onboarding' }))
    expect(onChange).toHaveBeenCalledWith('3')
    expect(screen.getByRole('button', { name: 'Onboarding' })).toHaveAttribute(
      'aria-current',
      'page'
    )
  })

  it('follows a controlled value and deletes items', () => {
    const onDelete = jest.fn()
    wrap(<ChatListView items={items} value="2" onDelete={onDelete} />)
    fireEvent.click(screen.getByRole('button', { name: 'Pricing 10:24' }))
    expect(screen.getByRole('button', { name: 'Invoices' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Delete Invoices' }))
    expect(onDelete).toHaveBeenCalledWith('2')
  })

  it('explains the empty list', () => {
    wrap(<ChatListView items={[]} />)
    expect(screen.getByText(/Start one/)).toBeTruthy()
  })
})
