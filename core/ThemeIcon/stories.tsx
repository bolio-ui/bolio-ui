import type { StoryFn, Meta } from '@storybook/react-vite'
import ThemeIcon from '.'
import { Check } from '@bolio-ui/icons'

export default {
  title: 'Data Display/ThemeIcon',
  component: ThemeIcon
} as Meta

export const Default: StoryFn = () => (
  <ThemeIcon type="success" light>
    <Check />
  </ThemeIcon>
)
