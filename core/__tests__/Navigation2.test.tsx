import React from 'react'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { BolioUIProvider, Navbar, Sidebar } from '..'

const wrap = (ui: React.ReactElement) =>
  render(<BolioUIProvider>{ui}</BolioUIProvider>)

// makes every media query match or fail
const screenSize = (narrow: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches: narrow && query.includes('max-width'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {}
  })) as unknown as typeof window.matchMedia
}

describe('<Navbar />', () => {
  const draw = () =>
    wrap(
      <Navbar brand="Acme" actions={<button type="button">Sign in</button>}>
        <Navbar.Link href="#home" active>
          Home
        </Navbar.Link>
        <Navbar.Link href="#pricing">Pricing</Navbar.Link>
      </Navbar>
    )

  it('shows the brand, the links and the actions on a wide screen', () => {
    screenSize(false)
    draw()
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(screen.getByText('Acme')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull()
  })

  it('folds the links into a menu on a narrow screen', () => {
    screenSize(true)
    draw()
    expect(screen.queryByRole('navigation')).toBeNull()
    const menu = screen.getByRole('button', { name: 'Menu' })
    expect(menu).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(menu)
    expect(menu).toHaveAttribute('aria-expanded', 'true')
    const panel = screen.getByRole('navigation', { name: 'Main' })
    expect(menu).toHaveAttribute('aria-controls', panel.id)
    fireEvent.click(within(panel).getByRole('link', { name: 'Pricing' }))
    expect(screen.queryByRole('navigation')).toBeNull()
    fireEvent.click(menu)
    fireEvent.keyDown(screen.getByRole('navigation'), { key: 'Escape' })
    expect(screen.queryByRole('navigation')).toBeNull()
  })
})

describe('<Sidebar />', () => {
  const draw = (props: Partial<React.ComponentProps<typeof Sidebar>> = {}) =>
    wrap(
      <Sidebar header="Acme" collapsible {...props}>
        <Sidebar.Section title="Workspace">
          <Sidebar.Item href="#dashboard" icon={<svg />} active>
            Dashboard
          </Sidebar.Item>
          <Sidebar.Item icon={<svg />} badge={3}>
            Inbox
          </Sidebar.Item>
        </Sidebar.Section>
      </Sidebar>
    )

  it('lists the sections and items, links and buttons', () => {
    draw()
    const list = screen.getByRole('list', { name: 'Workspace' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(screen.getByRole('button', { name: 'Inbox 3' })).toBeTruthy()
  })

  it('collapses to the icons, keeping the names for screen readers', () => {
    const onCollapsedChange = jest.fn()
    draw({ onCollapsedChange })
    const toggle = screen.getByRole('button', { name: 'Collapse sidebar' })
    fireEvent.click(toggle)
    expect(onCollapsedChange).toHaveBeenCalledWith(true)
    expect(toggle).toHaveAccessibleName('Expand sidebar')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const inbox = screen.getByRole('button', { name: 'Inbox' })
    expect(inbox).toHaveAttribute('title', 'Inbox')
    expect(screen.getByRole('list', { name: 'Workspace' })).toBeTruthy()
  })

  it('follows a controlled state', () => {
    draw({ collapsed: true })
    fireEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeTruthy()
  })
})
