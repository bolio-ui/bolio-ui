import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import Sidebar from '.'

export default {
  title: 'Navigation/Sidebar',
  component: Sidebar
} as Meta

export const Default: StoryFn = () => (
  <Sidebar header="Acme" collapsible>
    <Sidebar.Section title="Workspace">
      <Sidebar.Item href="#" active>
        Dashboard
      </Sidebar.Item>
      <Sidebar.Item href="#" badge={3}>
        Inbox
      </Sidebar.Item>
    </Sidebar.Section>
  </Sidebar>
)
