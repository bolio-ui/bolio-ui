import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import Navbar from '.'

export default {
  title: 'Navigation/Navbar',
  component: Navbar
} as Meta

export const Default: StoryFn = () => (
  <Navbar brand="Acme" actions={<button type="button">Sign in</button>}>
    <Navbar.Link href="#" active>
      Home
    </Navbar.Link>
    <Navbar.Link href="#">Pricing</Navbar.Link>
  </Navbar>
)
