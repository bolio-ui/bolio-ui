import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import ModelSelector from '.'

export default {
  title: 'Data Entry/ModelSelector',
  component: ModelSelector
} as Meta

export const Default: StoryFn = () => (
  <ModelSelector
    initialValue="fast"
    models={[
      {
        value: 'fast',
        label: 'Fast',
        description: 'Quick answers',
        provider: 'Acme'
      },
      {
        value: 'smart',
        label: 'Smart',
        description: 'Harder questions',
        provider: 'Acme'
      }
    ]}
  />
)
