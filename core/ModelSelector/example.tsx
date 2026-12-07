import ModelSelector from '.'

export default function Example() {
  return (
    <ModelSelector
      initialValue="fast"
      models={[
        {
          value: 'fast',
          label: 'Fast',
          description: 'Quick answers',
          provider: 'Acme'
        },
        {
          value: 'smart',
          label: 'Smart',
          description: 'Harder questions',
          provider: 'Acme'
        }
      ]}
    />
  )
}
