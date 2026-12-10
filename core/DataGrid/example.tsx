import DataGrid from '.'

const data = [
  { name: 'Ada Lovelace', role: 'Engineer', plan: 'Pro' },
  { name: 'Grace Hopper', role: 'Admiral', plan: 'Team' },
  { name: 'Alan Turing', role: 'Researcher', plan: 'Pro' }
]

export default function Example() {
  return (
    <DataGrid
      data={data}
      exportable
      columns={[
        { prop: 'name', label: 'Name', sortable: true },
        { prop: 'role', label: 'Role' },
        { prop: 'plan', label: 'Plan', sortable: true }
      ]}
    />
  )
}
