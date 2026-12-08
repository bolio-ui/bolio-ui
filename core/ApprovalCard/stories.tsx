import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ApprovalCard from '.'

export default {
  title: 'Feedback/ApprovalCard',
  component: ApprovalCard
} as Meta

export const Default: StoryFn = () => (
  <ApprovalCard
    title="Send the invoice to Acme"
    description="The agent wants to email invoice #1042."
  />
)
