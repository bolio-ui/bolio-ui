import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import PromptSuggestion from '.'

export default {
  title: 'Data Display/PromptSuggestion',
  component: PromptSuggestion
} as Meta

export const Default: StoryFn = () => (
  <PromptSuggestion
    suggestions={[
      'Summarize this page',
      'Write a reply',
      'Find the late invoices'
    ]}
  />
)
