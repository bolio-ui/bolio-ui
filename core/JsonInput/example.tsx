import JsonInput from '.'

export default function Example() {
  return (
    <JsonInput
      aria-label="Settings"
      initialValue='{"theme":"dark","beta":true}'
    />
  )
}
