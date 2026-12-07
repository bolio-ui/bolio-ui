import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import Terminal from '.'

export default {
  title: 'Data Display/Terminal',
  component: Terminal
} as Meta

export const Default: StoryFn = () => (
  <Terminal
    title="~/app"
    copyable
    lines={[
      { type: 'command', text: 'yarn add @bolio-ui/core' },
      { text: 'Done in 3.2s.' }
    ]}
  />
)
