import type { StoryFn, Meta } from '@storybook/react-vite'
import ScrollShadow from '.'

export default {
  title: 'Layout/ScrollShadow',
  component: ScrollShadow
} as Meta

export const Default: StoryFn = () => (
  <ScrollShadow h="8em">
    {Array.from({ length: 12 }, (_, index) => (
      <p key={index}>Line {index + 1}</p>
    ))}
  </ScrollShadow>
)
