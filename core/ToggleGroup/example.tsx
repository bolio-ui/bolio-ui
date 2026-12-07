import ToggleGroup from '.'

export default function Example() {
  return (
    <ToggleGroup multiple initialValue={['bold']} aria-label="Text style">
      <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
      <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
      <ToggleGroup.Item value="underline">Underline</ToggleGroup.Item>
    </ToggleGroup>
  )
}
