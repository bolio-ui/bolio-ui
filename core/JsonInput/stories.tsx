import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import JsonInput from '.'

export default {
  title: 'Data Entry/JsonInput',
  component: JsonInput
} as Meta

export const Default: StoryFn = () => (
  <JsonInput
    aria-label="Settings"
    initialValue='{"theme":"dark","beta":true}'
  />
)
