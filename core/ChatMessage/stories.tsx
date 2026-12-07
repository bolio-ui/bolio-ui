import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ChatMessage from '.'

export default {
  title: 'Data Display/ChatMessage',
  component: ChatMessage
} as Meta

export const Default: StoryFn = () => (
  <div style={{ display: 'grid', gap: 16 }}>
    <ChatMessage role="user">How do I reset my password?</ChatMessage>
    <ChatMessage copyValue="Open Settings." onRegenerate={() => {}}>
      Open Settings, then Security.
    </ChatMessage>
    <ChatMessage loading />
  </div>
)
