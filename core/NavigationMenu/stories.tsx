import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import NavigationMenu from '.'

export default {
  title: 'Navigation/NavigationMenu',
  component: NavigationMenu
} as Meta

export const Default: StoryFn = () => (
  <NavigationMenu aria-label="Main">
    <NavigationMenu.Item label="Products">
      <NavigationMenu.Link href="#" title="Analytics" description="Reports." />
    </NavigationMenu.Item>
    <NavigationMenu.Item label="Docs" href="#" />
  </NavigationMenu>
)
