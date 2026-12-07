import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import DataGrid from '.'

export default {
  title: 'Data Display/DataGrid',
  component: DataGrid
} as Meta

const data = [
  { name: 'Ada Lovelace', role: 'Engineer', plan: 'Pro' },
  { name: 'Grace Hopper', role: 'Admiral', plan: 'Team' },
  { name: 'Alan Turing', role: 'Researcher', plan: 'Pro' }
]

export const Default: StoryFn = () => (
  <DataGrid
    data={data}
    exportable
    selectable
    columns={[
      { prop: 'name', label: 'Name', sortable: true },
      { prop: 'role', label: 'Role' },
      { prop: 'plan', label: 'Plan', sortable: true, hidden: true }
    ]}
  />
)
