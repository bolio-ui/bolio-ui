import { useState } from 'react'
import Menu from '../Menu'
import Menubar from '.'

export default function Example() {
  const [sidebar, setSidebar] = useState(true)
  return (
    <Menubar>
      <Menubar.Menu label="File">
        <Menu.Item shortcut="⌘N">New</Menu.Item>
        <Menu.Item shortcut="⌘O">Open</Menu.Item>
        <Menu.Divider />
        <Menu.Item>Export</Menu.Item>
      </Menubar.Menu>
      <Menubar.Menu label="Edit">
        <Menu.Item shortcut="⌘Z">Undo</Menu.Item>
        <Menu.Item shortcut="⇧⌘Z">Redo</Menu.Item>
      </Menubar.Menu>
      <Menubar.Menu label="View">
        <Menu.CheckboxItem checked={sidebar} onChange={setSidebar}>
          Show sidebar
        </Menu.CheckboxItem>
      </Menubar.Menu>
    </Menubar>
  )
}
