import type { StoryFn, Meta } from '@storybook/react-vite'
import FileButton from '.'

export default {
  title: 'Buttons/FileButton',
  component: FileButton
} as Meta

export const Default: StoryFn = () => (
  <FileButton accept="image/*">Upload image</FileButton>
)
