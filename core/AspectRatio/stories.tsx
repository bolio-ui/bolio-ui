import type { StoryFn, Meta } from '@storybook/react-vite'
import AspectRatio from '.'

export default {
  title: 'Layout/AspectRatio',
  component: AspectRatio
} as Meta

export const Default: StoryFn = () => (
  <AspectRatio ratio={16 / 9} w="20em">
    <div style={{ background: 'rgba(127, 127, 127, 0.2)' }}>16 / 9</div>
  </AspectRatio>
)
