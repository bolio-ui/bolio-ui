import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ChatSource from '.'

export default {
  title: 'Data Display/ChatSource',
  component: ChatSource
} as Meta

export const Default: StoryFn = () => (
  <ChatSource index={1} href="https://example.com/pricing" title="Pricing" />
)
