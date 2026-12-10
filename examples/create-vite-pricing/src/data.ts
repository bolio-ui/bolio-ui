// monthly is the price of one month, yearly is the price of one month when paid for the year
export const plans = [
  {
    name: 'Free',
    description: 'For trying Bolio UI on a side project.',
    monthly: 0,
    yearly: 0,
    cta: 'Start for free',
    note: 'No credit card needed.',
    recommended: false,
    features: ['3 projects', '1 GB of storage', 'Community support']
  },
  {
    name: 'Pro',
    description: 'For one person who ships every week.',
    monthly: 12,
    yearly: 10,
    cta: 'Start Pro',
    note: '14 days free. Cancel anytime.',
    recommended: true,
    features: [
      'Unlimited projects',
      '100 GB of storage',
      'Answers in 24 hours',
      'Export to PDF and CSV'
    ]
  },
  {
    name: 'Team',
    description: 'For a team that works on the same projects.',
    monthly: 29,
    yearly: 24,
    cta: 'Start Team',
    note: '14 days free. Cancel anytime.',
    recommended: false,
    features: [
      'Everything in Pro',
      '1 TB of storage',
      'Up to 10 members',
      'Roles and permissions'
    ]
  }
]

export const faq = [
  [
    'Can I change plans later?',
    'Yes. You move up or down from the billing page, and the change applies at the next charge.'
  ],
  [
    'What happens after the 14 days?',
    'You choose to keep the plan or return to Free. We charge nothing until you add a payment method.'
  ],
  [
    'How do I cancel?',
    'Open the billing page and select Cancel plan. Your projects stay available on Free.'
  ]
] as const
