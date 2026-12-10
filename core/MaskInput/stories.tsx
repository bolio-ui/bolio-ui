import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import MaskInput from '.'

export default {
  title: 'Data Entry/MaskInput',
  component: MaskInput
} as Meta

export const Default: StoryFn = () => (
  <MaskInput label="Phone" mask="(###) ###-####" />
)
