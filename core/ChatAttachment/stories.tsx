import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ChatAttachment from '.'

export default {
  title: 'Data Display/ChatAttachment',
  component: ChatAttachment
} as Meta

export const Default: StoryFn = () => (
  <ChatAttachment name="report.pdf" size={482000} />
)
