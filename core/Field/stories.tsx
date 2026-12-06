import type { StoryFn, Meta } from '@storybook/react-vite'
import Field from '.'
import Input from '../Input'

export default {
  title: 'Forms/Field',
  component: Field
} as Meta

export const Default: StoryFn = () => (
  <Field label="Email" description="We send the receipt here." required>
    <Input placeholder="you@company.com" />
  </Field>
)
