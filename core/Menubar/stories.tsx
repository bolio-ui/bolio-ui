import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import Menubar from '.'
import Menu from '../Menu'

export default {
  title: 'Navigation/Menubar',
  component: Menubar
} as Meta

export const Default: StoryFn = () => (
  <Menubar>
    <Menubar.Menu label="File">
      <Menu.Item>New</Menu.Item>
      <Menu.Item>Open</Menu.Item>
    </Menubar.Menu>
    <Menubar.Menu label="Edit">
      <Menu.Item>Undo</Menu.Item>
      <Menu.Item>Redo</Menu.Item>
    </Menubar.Menu>
  </Menubar>
)
