export interface Tool {
  name: string
  input: unknown
  output: unknown
}

export interface ChatItem {
  id: string
  role: 'user' | 'assistant'
  text: string
  reasoning?: { text: string; seconds: number }
  tools?: Tool[]
  sources?: Array<{ title: string; href: string }>
  // an action the assistant asks to run
  approval?: {
    title: string
    description: string
    status: 'pending' | 'approved' | 'rejected'
  }
}

export interface Conversation {
  id: string
  title: string
  time: string
  group: string
  messages: ChatItem[]
}

export const models = [
  {
    value: 'swift',
    label: 'Swift',
    description: 'Fast answers for everyday work',
    provider: 'Acme AI'
  },
  {
    value: 'deep',
    label: 'Deep',
    description: 'Thinks longer on hard questions',
    provider: 'Acme AI'
  },
  {
    value: 'local',
    label: 'Local',
    description: 'Runs on your own machine',
    provider: 'Open models'
  }
]

export const suggestions = [
  'Which invoices are late?',
  'Summarize the meeting notes',
  'Write a reply to the customer',
  'Plan the launch week'
]

export const conversations: Conversation[] = [
  {
    id: 'c1',
    title: 'Late invoices',
    time: '10:24',
    group: 'Today',
    messages: [
      { id: 'm1', role: 'user', text: 'Which invoices are late?' },
      {
        id: 'm2',
        role: 'assistant',
        reasoning: {
          text: 'The user wants invoices past their due date. I will search the invoices with the status late and add up the totals.',
          seconds: 3
        },
        tools: [
          {
            name: 'search_invoices',
            input: { status: 'late' },
            output: [
              { id: 1042, customer: 'Acme', total: 840 },
              { id: 1043, customer: 'Acme', total: 400 }
            ]
          }
        ],
        text: 'Two invoices are late, both from Acme: #1042 for $840 and #1043 for $400, so $1,240 in total. Both were due on March 31.',
        sources: [
          { title: 'Invoice #1042', href: 'https://example.com/invoices/1042' },
          { title: 'Invoice #1043', href: 'https://example.com/invoices/1043' }
        ],
        approval: {
          title: 'Send a reminder to Acme',
          description:
            'The assistant wants to email billing@acme.com about both invoices.',
          status: 'pending'
        }
      }
    ]
  },
  {
    id: 'c2',
    title: 'Onboarding email',
    time: '09:02',
    group: 'Today',
    messages: [
      {
        id: 'm3',
        role: 'user',
        text: 'Write a short welcome email for new customers.'
      },
      {
        id: 'm4',
        role: 'assistant',
        text: 'Welcome to Acme! Your workspace is ready. Start by inviting your team from Settings, and reply to this email if you need a hand.'
      }
    ]
  },
  {
    id: 'c3',
    title: 'Launch checklist',
    time: 'Mon',
    group: 'This week',
    messages: [
      { id: 'm5', role: 'user', text: 'What is left before the launch?' },
      {
        id: 'm6',
        role: 'assistant',
        text: 'Three things: the pricing page review, the status page, and the email to the beta users.'
      }
    ]
  }
]
