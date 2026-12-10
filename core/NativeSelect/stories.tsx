import type { StoryFn, Meta } from '@storybook/react-vite'
import NativeSelect from '.'

export default {
  title: 'Forms/NativeSelect',
  component: NativeSelect
} as Meta

export const Default: StoryFn = () => (
  <NativeSelect aria-label="Country" defaultValue="br">
    <option value="br">Brazil</option>
    <option value="pt">Portugal</option>
  </NativeSelect>
)
