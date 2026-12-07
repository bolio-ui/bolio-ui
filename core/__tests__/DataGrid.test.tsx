import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { BolioUIProvider, DataGrid, Table } from '..'

const data = [
  { id: 1, name: 'Ada Lovelace', role: 'Engineer', plan: 'Pro' },
  {
    id: 2,
    name: 'Grace "Amazing" Hopper',
    role: 'Admiral, Navy',
    plan: 'Team'
  },
  { id: 3, name: 'Alan Turing', role: 'Researcher', plan: 'Pro' }
]

const columns = [
  { prop: 'name' as const, label: 'Name', sortable: true },
  { prop: 'role' as const, label: 'Role' },
  { prop: 'plan' as const, label: 'Plan', hidden: true }
]

const draw = (node: React.ReactElement) =>
  render(<BolioUIProvider>{node}</BolioUIProvider>)

const names = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0].textContent)

describe('<DataGrid />', () => {
  it('shows the visible columns, the rows and their count', () => {
    draw(<DataGrid data={data} columns={columns} />)
    expect(
      screen.getByRole('columnheader', { name: 'Name' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Plan' })).toBeNull()
    expect(names()).toHaveLength(3)
    expect(screen.getByText('3 of 3 rows')).toBeInTheDocument()
  })

  it('keeps the rows that have the searched text and counts them', () => {
    const onSearchChange = jest.fn()
    draw(
      <DataGrid data={data} columns={columns} onSearchChange={onSearchChange} />
    )
    fireEvent.change(screen.getByRole('textbox', { name: 'Search rows' }), {
      target: { value: 'alan' }
    })
    expect(onSearchChange).toHaveBeenLastCalledWith('alan')
    expect(names()).toEqual(['Alan Turing'])
    expect(screen.getByText('1 of 3 rows')).toBeInTheDocument()
  })

  it('does not search a hidden column, and says what to do with no result', () => {
    draw(<DataGrid data={data} columns={columns} initialSearch="Team" />)
    // "Team" is only in the hidden Plan column
    expect(screen.getByText(/No rows match the search/)).toBeInTheDocument()
  })

  it('leaves a column out of the search with searchable false', () => {
    draw(
      <DataGrid
        data={data}
        initialSearch="engineer"
        columns={[
          { prop: 'name', label: 'Name' },
          { prop: 'role', label: 'Role', searchable: false }
        ]}
      />
    )
    expect(screen.getByText(/No rows match the search/)).toBeInTheDocument()
  })

  it('shows and hides columns from the menu, and keeps the sort', () => {
    draw(<DataGrid data={data} columns={columns} />)
    fireEvent.click(screen.getByRole('button', { name: 'Name' }))
    expect(names()[0]).toBe('Ada Lovelace')
    fireEvent.click(screen.getByRole('button', { name: 'Name' }))
    expect(names()[0]).toBe('Grace "Amazing" Hopper')

    fireEvent.click(screen.getByRole('button', { name: 'Columns' }))
    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Plan' }))
    expect(
      screen.getByRole('columnheader', { name: 'Plan' })
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Role' }))
    expect(screen.queryByRole('columnheader', { name: 'Role' })).toBeNull()
    // the order of the columns is the one of `columns`, and the sort is kept
    const headers = screen
      .getAllByRole('columnheader')
      .map((header) => header.textContent)
    expect(headers).toEqual(['Name', 'Plan'])
    expect(names()[0]).toBe('Grace "Amazing" Hopper')
  })

  it('exports the rows in view, with the visible columns, as CSV', async () => {
    const create = jest.fn(() => 'blob:file')
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: jest.fn() })
    jest
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined)
    draw(
      <DataGrid
        data={data}
        columns={columns}
        exportable
        exportName="team.csv"
      />
    )
    fireEvent.change(screen.getByRole('textbox', { name: 'Search rows' }), {
      target: { value: 'grace' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))
    const [blob] = create.mock.calls[0] as unknown as [Blob]
    const text = await new Promise<string>((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.readAsText(blob)
    })
    expect(text).toBe('Name,Role\n"Grace ""Amazing"" Hopper","Admiral, Navy"')
  })

  it('has no export button or search when turned off', () => {
    draw(
      <DataGrid
        data={data}
        columns={columns}
        searchable={false}
        columnToggle={false}
      />
    )
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Columns' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Export CSV' })).toBeNull()
  })

  it('passes selection and pagination to the table', () => {
    const onSelectionChange = jest.fn()
    draw(
      <DataGrid
        data={data}
        columns={columns}
        selectable
        rowKey="id"
        pagination={{ pageSize: 2 }}
        onSelectionChange={onSelectionChange}
      />
    )
    expect(names()).toHaveLength(2)
    fireEvent.click(screen.getAllByRole('checkbox')[1])
    expect(onSelectionChange).toHaveBeenLastCalledWith([1], [data[0]])
  })
})

describe('<Table.Column hidden />', () => {
  it('leaves the column out of the head and the cells', () => {
    draw(
      <Table data={data}>
        <Table.Column prop="name" label="Name" />
        <Table.Column prop="role" label="Role" hidden />
      </Table>
    )
    expect(screen.queryByRole('columnheader', { name: 'Role' })).toBeNull()
    expect(screen.getAllByRole('row')[1].querySelectorAll('td')).toHaveLength(1)
  })
})
