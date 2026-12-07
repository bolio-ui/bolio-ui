import ColorSwatchPicker from '.'

export default function Example() {
  return (
    <ColorSwatchPicker
      aria-label="Label color"
      colors={['#0070f3', '#7928ca', '#ff0080', '#f5a623', '#17c964']}
      initialValue="#0070f3"
    />
  )
}
