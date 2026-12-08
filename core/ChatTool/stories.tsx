import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ChatTool from '.'

export default {
  title: 'Data Display/ChatTool',
  component: ChatTool
} as Meta

export const Default: StoryFn = () => (
  <ChatTool
    name="get_weather"
    input={{ city: 'Lisbon' }}
    output={{ temperature: 21 }}
    initialOpen
  />
)
