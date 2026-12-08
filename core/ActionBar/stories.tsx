import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ActionBar from '.'

export default {
  title: 'Feedback/ActionBar',
  component: ActionBar
} as Meta

export const Default: StoryFn = () => (
  <ActionBar count={3} fixed={false} onClear={() => {}}>
    <button type="button">Archive</button>
  </ActionBar>
)
