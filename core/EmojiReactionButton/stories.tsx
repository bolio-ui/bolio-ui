import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import EmojiReactionButton from '.'

export default {
  title: 'Buttons/EmojiReactionButton',
  component: EmojiReactionButton
} as Meta

export const Default: StoryFn = () => (
  <EmojiReactionButton emoji="👍" count={4} label="Thumbs up" />
)
