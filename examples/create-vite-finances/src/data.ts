export const cashflow = [
  { month: 'Jun', income: 8200, expenses: 5900 },
  { month: 'Jul', income: 8400, expenses: 6300 },
  { month: 'Aug', income: 8100, expenses: 5600 },
  { month: 'Sep', income: 9300, expenses: 6100 },
  { month: 'Oct', income: 9100, expenses: 6800 },
  { month: 'Nov', income: 9800, expenses: 6200 }
]

export const categories = [
  { name: 'Housing', value: 2400 },
  { name: 'Food', value: 1300 },
  { name: 'Transport', value: 900 },
  { name: 'Leisure', value: 800 },
  { name: 'Other', value: 800 }
]

export const merchants = [
  { name: 'Landlord', value: 2400 },
  { name: 'Supermarket', value: 860 },
  { name: 'Gas station', value: 420 },
  { name: 'Streaming', value: 45 }
]

export const kpis = [
  { label: 'Balance', value: '$24,580', change: 4.1 },
  { label: 'Income', value: '$9,800', change: 7.7 },
  { label: 'Expenses', value: '$6,200', change: -8.8, invert: true },
  { label: 'Savings rate', value: '37%', change: 5.2 }
]

export interface Transaction {
  id: number
  date: string
  description: string
  category: string
  amount: number
}

export const transactions: Transaction[] = [
  {
    id: 1,
    date: 'Nov 28',
    description: 'Salary',
    category: 'Income',
    amount: 8500
  },
  {
    id: 2,
    date: 'Nov 27',
    description: 'Supermarket',
    category: 'Food',
    amount: -184.3
  },
  {
    id: 3,
    date: 'Nov 25',
    description: 'Freelance project',
    category: 'Income',
    amount: 1300
  },
  {
    id: 4,
    date: 'Nov 24',
    description: 'Gas station',
    category: 'Transport',
    amount: -72.5
  },
  {
    id: 5,
    date: 'Nov 22',
    description: 'Cinema',
    category: 'Leisure',
    amount: -36
  },
  {
    id: 6,
    date: 'Nov 20',
    description: 'Streaming',
    category: 'Leisure',
    amount: -15
  },
  {
    id: 7,
    date: 'Nov 05',
    description: 'Rent',
    category: 'Housing',
    amount: -2400
  }
]
