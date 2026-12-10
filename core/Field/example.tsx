import Field from '.'
import Input from '../Input'

export default function Example() {
  return (
    <Field label="Email" description="We send the receipt here." required>
      <Input placeholder="you@company.com" />
    </Field>
  )
}
