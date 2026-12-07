import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import {
  BolioUIProvider,
  CompareSlider,
  Menu,
  Menubar,
  NavigationMenu
} from '..'

const draw = (node: React.ReactElement) =>
  render(<BolioUIProvider>{node}</BolioUIProvider>)

const bar = (
  <Menubar>
    <Menubar.Menu label="File">
      <Menu.Item>New</Menu.Item>
    </Menubar.Menu>
    <Menubar.Menu label="Edit">
      <Menu.Item>Undo</Menu.Item>
    </Menubar.Menu>
  </Menubar>
)

describe('<Menubar />', () => {
  it('opens one menu at a time and switches on hover', () => {
    draw(bar)
    expect(screen.getByRole('menubar')).toBeInTheDocument()
    fireEvent.click(screen.getByText('File'))
    expect(screen.getByText('New')).toBeInTheDocument()
    fireEvent.mouseEnter(screen.getByText('Edit'))
    expect(screen.getByText('Undo')).toBeInTheDocument()
    expect(screen.getByText('File').closest('button')).toHaveAttribute(
      'aria-expanded',
      'false'
    )
  })

  it('moves between the menus with the arrows', () => {
    draw(bar)
    const file = screen.getByText('File').closest('button') as HTMLElement
    file.focus()
    fireEvent.keyDown(file, { key: 'ArrowRight' })
    expect(screen.getByText('Edit').closest('button')).toHaveFocus()
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowLeft' })
    expect(file).toHaveFocus()
  })
})

describe('<NavigationMenu />', () => {
  const nav = (
    <NavigationMenu aria-label="Main">
      <NavigationMenu.Item label="Products">
        <NavigationMenu.Link
          href="#a"
          title="Analytics"
          description="Reports"
        />
      </NavigationMenu.Item>
      <NavigationMenu.Item label="Docs" href="#docs" active />
    </NavigationMenu>
  )

  it('opens a panel on click and closes it with Escape', () => {
    draw(nav)
    const trigger = screen.getByRole('button', { name: 'Products' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Reports')).toBeInTheDocument()
    fireEvent.keyDown(trigger, { key: 'Escape' })
    expect(screen.queryByText('Reports')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('opens on hover and closes after the leave delay', () => {
    jest.useFakeTimers()
    draw(nav)
    const item = screen.getByRole('button', { name: 'Products' }).closest('li')
    fireEvent.mouseEnter(item as HTMLElement)
    expect(screen.getByText('Reports')).toBeInTheDocument()
    fireEvent.mouseLeave(item as HTMLElement)
    act(() => {
      jest.advanceTimersByTime(200)
    })
    expect(screen.queryByText('Reports')).not.toBeInTheDocument()
    jest.useRealTimers()
  })

  it('marks the current page and moves with the arrows', () => {
    draw(nav)
    const docs = screen.getByRole('link', { name: 'Docs' })
    expect(docs).toHaveAttribute('aria-current', 'page')
    const products = screen.getByRole('button', { name: 'Products' })
    products.focus()
    fireEvent.keyDown(products, { key: 'ArrowRight' })
    expect(docs).toHaveFocus()
  })
})

describe('<CompareSlider />', () => {
  it('moves the divider with the keys and reports it', () => {
    const onChange = jest.fn()
    draw(
      <CompareSlider
        initialValue={50}
        onChange={onChange}
        before={<div>Before</div>}
        after={<div>After</div>}
      />
    )
    const divider = screen.getByRole('slider', { name: 'Comparison' })
    expect(divider).toHaveAttribute('aria-valuenow', '50')
    fireEvent.keyDown(divider, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith(55)
    fireEvent.keyDown(divider, { key: 'End' })
    expect(divider).toHaveAttribute('aria-valuenow', '100')
    fireEvent.keyDown(divider, { key: 'Home' })
    expect(divider).toHaveAttribute('aria-valuenow', '0')
  })
})
