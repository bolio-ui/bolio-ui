import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import HueSlider from '.'

export default {
  title: 'Data Entry/HueSlider',
  component: HueSlider
} as Meta

export const Default: StoryFn = () => <HueSlider initialValue={210} />
