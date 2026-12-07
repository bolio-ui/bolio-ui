import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ColorSwatchPicker from '.'

export default {
  title: 'Data Entry/ColorSwatchPicker',
  component: ColorSwatchPicker
} as Meta

export const Default: StoryFn = () => (
  <ColorSwatchPicker
    aria-label="Label color"
    colors={['#0070f3', '#7928ca', '#ff0080', '#f5a623', '#17c964']}
    initialValue="#0070f3"
  />
)
