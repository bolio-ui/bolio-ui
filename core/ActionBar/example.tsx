import ActionBar from '.'

export default function Example() {
  return (
    <ActionBar count={3} fixed={false} onClear={() => {}}>
      <button type="button">Archive</button>
    </ActionBar>
  )
}
