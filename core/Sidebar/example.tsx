import Sidebar from '.'

export default function Example() {
  return (
    <Sidebar header="Acme" collapsible>
      <Sidebar.Section title="Workspace">
        <Sidebar.Item href="#" active>
          Dashboard
        </Sidebar.Item>
        <Sidebar.Item href="#" badge={3}>
          Inbox
        </Sidebar.Item>
      </Sidebar.Section>
    </Sidebar>
  )
}
