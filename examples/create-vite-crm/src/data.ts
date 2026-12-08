export interface Deal {
  id: string
  company: string
  value: number
  owner: string
}

export const stages: Array<{ id: string; title: string; deals: Deal[] }> = [
  {
    id: 'lead',
    title: 'Lead',
    deals: [
      { id: 'd1', company: 'Northwind', value: 12000, owner: 'AS' },
      { id: 'd2', company: 'Globex', value: 8500, owner: 'ML' },
      { id: 'd3', company: 'Initech', value: 4200, owner: 'JR' }
    ]
  },
  {
    id: 'qualified',
    title: 'Qualified',
    deals: [
      { id: 'd4', company: 'Umbrella', value: 23000, owner: 'AS' },
      { id: 'd5', company: 'Hooli', value: 15000, owner: 'JR' }
    ]
  },
  {
    id: 'proposal',
    title: 'Proposal',
    deals: [
      { id: 'd6', company: 'Stark Industries', value: 48000, owner: 'ML' }
    ]
  },
  {
    id: 'won',
    title: 'Won',
    deals: [
      { id: 'd7', company: 'Wayne Enterprises', value: 31000, owner: 'AS' }
    ]
  }
]

export interface Contact {
  id: number
  name: string
  company: string
  email: string
  status: 'Customer' | 'Lead' | 'Churned'
  lastContact: string
}

export const contacts: Contact[] = [
  {
    id: 1,
    name: 'Ana Souza',
    company: 'Northwind',
    email: 'ana@northwind.com',
    status: 'Lead',
    lastContact: '2 days ago'
  },
  {
    id: 2,
    name: 'Marcos Lima',
    company: 'Globex',
    email: 'marcos@globex.com',
    status: 'Lead',
    lastContact: 'Today'
  },
  {
    id: 3,
    name: 'Julia Reis',
    company: 'Umbrella',
    email: 'julia@umbrella.com',
    status: 'Customer',
    lastContact: 'Last week'
  },
  {
    id: 4,
    name: 'Pedro Alves',
    company: 'Hooli',
    email: 'pedro@hooli.com',
    status: 'Customer',
    lastContact: 'Yesterday'
  },
  {
    id: 5,
    name: 'Carla Dias',
    company: 'Initech',
    email: 'carla@initech.com',
    status: 'Churned',
    lastContact: '3 months ago'
  },
  {
    id: 6,
    name: 'Rafael Costa',
    company: 'Stark Industries',
    email: 'rafael@stark.com',
    status: 'Lead',
    lastContact: 'Today'
  },
  {
    id: 7,
    name: 'Beatriz Melo',
    company: 'Wayne Enterprises',
    email: 'bia@wayne.com',
    status: 'Customer',
    lastContact: '4 days ago'
  }
]

export const kpis = [
  { label: 'Pipeline value', value: '$141,700', change: 18.2 },
  { label: 'Won this month', value: '$31,000', change: 6.5 },
  { label: 'Days to close', value: '24', change: -3, invert: true }
]
