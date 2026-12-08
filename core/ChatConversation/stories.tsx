import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ChatConversation from '.'

export default {
  title: 'Data Display/ChatConversation',
  component: ChatConversation
} as Meta

export const Default: StoryFn = () => (
  <ChatConversation h={10}>
    <p>How many seats does the Team plan have?</p>
    <p>The Team plan starts at two seats.</p>
  </ChatConversation>
)
