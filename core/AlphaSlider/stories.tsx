import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import AlphaSlider from '.'

export default {
  title: 'Data Entry/AlphaSlider',
  component: AlphaSlider
} as Meta

export const Default: StoryFn = () => (
  <AlphaSlider color="#0070f3" initialValue={0.6} />
)
