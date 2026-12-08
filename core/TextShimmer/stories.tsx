import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import TextShimmer from '.'

export default {
  title: 'Feedback/TextShimmer',
  component: TextShimmer
} as Meta

export const Default: StoryFn = () => (
  <TextShimmer>Searching the docs</TextShimmer>
)
