import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ColorArea from '.'

export default {
  title: 'Data Entry/ColorArea',
  component: ColorArea
} as Meta

export const Default: StoryFn = () => <ColorArea initialValue="#0070f3" />
