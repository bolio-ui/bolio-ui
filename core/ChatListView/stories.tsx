import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ChatListView from '.'

export default {
  title: 'Navigation/ChatListView',
  component: ChatListView
} as Meta

export const Default: StoryFn = () => (
  <ChatListView
    initialValue="1"
    items={[
      { id: '1', title: 'Pricing questions', time: '10:24', group: 'Today' },
      { id: '2', title: 'Late invoices', time: 'Mon', group: 'This week' }
    ]}
  />
)
