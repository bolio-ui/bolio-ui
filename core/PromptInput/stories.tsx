import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import PromptInput from '.'

export default {
  title: 'Forms/PromptInput',
  component: PromptInput
} as Meta

export const Default: StoryFn = () => <PromptInput onSubmit={() => {}} />

export const Streaming: StoryFn = () => (
  <PromptInput streaming onStop={() => {}} />
)
