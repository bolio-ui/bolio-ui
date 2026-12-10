export type Folder =
  'inbox' | 'starred' | 'sent' | 'drafts' | 'archive' | 'trash'

export interface Message {
  id: string
  folder: Exclude<Folder, 'starred'>
  from: string
  email: string
  subject: string
  body: string
  time: string
  read: boolean
  starred: boolean
  label?: 'Work' | 'Billing' | 'Personal'
}

export const messages: Message[] = [
  {
    id: '1',
    folder: 'inbox',
    from: 'Ana Souza',
    email: 'ana@acme.com',
    subject: 'Contract for the new office',
    body: 'Hi, the landlord sent the final version of the contract. Can you read it before Friday? The only change is the length, now three years instead of two.',
    time: '10:24',
    read: false,
    starred: true,
    label: 'Work'
  },
  {
    id: '2',
    folder: 'inbox',
    from: 'Billing',
    email: 'billing@cloud.dev',
    subject: 'Your invoice for March',
    body: 'Your invoice for March is ready. The total is $240.00 and it will be charged to the card ending in 4242 on April 1.',
    time: '09:02',
    read: false,
    starred: false,
    label: 'Billing'
  },
  {
    id: '3',
    folder: 'inbox',
    from: 'Marcos Lima',
    email: 'marcos@acme.com',
    subject: 'Design review moved to 3 PM',
    body: 'The design review moved to 3 PM, in the big room. Bring the new onboarding screens if they are ready.',
    time: 'Yesterday',
    read: true,
    starred: false,
    label: 'Work'
  },
  {
    id: '4',
    folder: 'inbox',
    from: 'Julia Reis',
    email: 'julia@mail.com',
    subject: 'Dinner on Saturday?',
    body: 'We are going to the new place downtown on Saturday at 8. Want to come?',
    time: 'Mon',
    read: true,
    starred: true,
    label: 'Personal'
  },
  {
    id: '5',
    folder: 'sent',
    from: 'Ana Souza',
    email: 'ana@acme.com',
    subject: 'Re: Quarterly numbers',
    body: 'Thanks, the numbers look right. I added the notes from the call at the end.',
    time: 'Mon',
    read: true,
    starred: false
  },
  {
    id: '6',
    folder: 'drafts',
    from: 'Team',
    email: 'team@acme.com',
    subject: 'Welcome to the team',
    body: 'Welcome aboard! Here is what your first week looks like.',
    time: 'Sun',
    read: true,
    starred: false
  }
]
