import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ToggleGroup from '.'

export default {
  title: 'Data Entry/ToggleGroup',
  component: ToggleGroup
} as Meta

export const Default: StoryFn = () => (
  <ToggleGroup multiple initialValue={['bold']} aria-label="Text style">
    <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
    <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
    <ToggleGroup.Item value="underline">Underline</ToggleGroup.Item>
  </ToggleGroup>
)
