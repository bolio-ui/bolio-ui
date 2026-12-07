import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import Reasoning from '.'

export default {
  title: 'Data Display/Reasoning',
  component: Reasoning
} as Meta

export const Default: StoryFn = () => (
  <Reasoning duration={4} initialOpen>
    The user asks for the cheapest plan with two seats. Team starts at two
    seats, so Team is the answer.
  </Reasoning>
)
