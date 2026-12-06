import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import RangeSlider from '.'
import type { RangeSliderValue } from '.'

export default {
  title: 'Forms/RangeSlider',
  component: RangeSlider
} as Meta

export const Default: StoryFn = () => {
  const [range, setRange] = React.useState<RangeSliderValue>([20, 80])
  return <RangeSlider value={range} onChange={setRange} />
}
