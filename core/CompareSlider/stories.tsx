import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import CompareSlider from '.'

export default {
  title: 'Media/CompareSlider',
  component: CompareSlider
} as Meta

export const Default: StoryFn = () => (
  <CompareSlider
    before={<img src="https://bolio-ui.com/logo-white.jpg" alt="Before" />}
    after={
      <img
        src="https://bolio-ui.com/logo-white.jpg"
        alt="After"
        style={{ filter: 'grayscale(1)' }}
      />
    }
  />
)
