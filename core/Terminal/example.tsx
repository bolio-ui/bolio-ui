import Terminal from '.'

export default function Example() {
  return (
    <Terminal
      title="~/app"
      copyable
      lines={[
        { type: 'command', text: 'yarn add @bolio-ui/core' },
        { text: 'Done in 3.2s.' }
      ]}
    />
  )
}
