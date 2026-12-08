import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import TrendChip from '.'

export default {
  title: 'Data Display/TrendChip',
  component: TrendChip
} as Meta

export const Default: StoryFn = () => <TrendChip value={12.5} />
