import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import {
  BolioUIProvider,
  Input,
  JsonInput,
  MaskInput,
  QRCode,
  TableOfContents,
  ToggleGroup
} from '..'
import { encodeQR } from '../QRCode/qr-encode'

const draw = (node: React.ReactElement) =>
  render(<BolioUIProvider>{node}</BolioUIProvider>)

describe('<ToggleGroup />', () => {
  const items = (
    <>
      <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
      <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
    </>
  )

  it('keeps one item on and turns it off on a second press', () => {
    const onChange = jest.fn()
    draw(
      <ToggleGroup aria-label="Style" onChange={onChange}>
        {items}
      </ToggleGroup>
    )
    const bold = screen.getByRole('button', { name: 'Bold' })
    fireEvent.click(bold)
    expect(bold).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Italic' }))
    expect(bold).toHaveAttribute('aria-pressed', 'false')
    expect(onChange).toHaveBeenLastCalledWith('italic')
    fireEvent.click(screen.getByRole('button', { name: 'Italic' }))
    expect(onChange).toHaveBeenLastCalledWith('')
  })

  it('keeps a list with multiple', () => {
    const onChange = jest.fn()
    draw(
      <ToggleGroup multiple initialValue={['bold']} onChange={onChange}>
        {items}
      </ToggleGroup>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Italic' }))
    expect(onChange).toHaveBeenLastCalledWith(['bold', 'italic'])
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }))
    expect(onChange).toHaveBeenLastCalledWith(['italic'])
  })
})

describe('<Input /> controlled', () => {
  it('shows the value it gets, not what was typed', () => {
    const onChange = jest.fn()
    draw(<Input aria-label="Name" value="Ada" onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: 'Name' })
    fireEvent.change(input, { target: { value: 'Ada!' } })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(input).toHaveValue('Ada')
  })
})

describe('<MaskInput />', () => {
  it('writes the literals of the mask and drops what does not fit', () => {
    const onChange = jest.fn()
    draw(<MaskInput aria-label="Phone" mask="(###) ###" onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: 'Phone' })
    expect(input).toHaveAttribute('placeholder', '(___) ___')
    expect(input).toHaveAttribute('inputmode', 'numeric')
    fireEvent.change(input, { target: { value: '12a34567' } })
    expect(onChange).toHaveBeenLastCalledWith('(123) 456')
    expect(input).toHaveValue('(123) 456')
  })
})

describe('<JsonInput />', () => {
  it('formats valid JSON on blur and shows an error for invalid text', () => {
    const onChange = jest.fn()
    draw(<JsonInput aria-label="Data" onChange={onChange} />)
    const field = screen.getByRole('textbox', { name: 'Data' })
    fireEvent.change(field, { target: { value: '{"a":1}' } })
    fireEvent.blur(field)
    expect(onChange).toHaveBeenLastCalledWith('{\n  "a": 1\n}')
    fireEvent.change(field, { target: { value: '{"a":' } })
    fireEvent.blur(field)
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText(/not valid JSON/)).toBeInTheDocument()
    fireEvent.change(field, { target: { value: '[]' } })
    expect(field).not.toHaveAttribute('aria-invalid')
  })
})

describe('<QRCode />', () => {
  it('draws the modules of the text with a quiet zone', () => {
    draw(<QRCode value="Hello" quietZone={2} />)
    const svg = screen.getByRole('img', { name: 'Hello' })
    // version 1 is 21 modules, plus 2 on each side
    expect(svg).toHaveAttribute('viewBox', '0 0 25 25')
  })

  it('places the finder patterns in three corners', () => {
    const grid = encodeQR('https://bolio-ui.com', 'H')
    const size = grid.length
    ;[
      [0, 0],
      [size - 7, 0],
      [0, size - 7]
    ].forEach(([x, y]) => {
      expect(grid[y][x]).toBe(true)
      expect(grid[y + 1][x + 1]).toBe(false)
      expect(grid[y + 3][x + 3]).toBe(true)
    })
    expect(() => encodeQR('x'.repeat(3000), 'H')).toThrow(RangeError)
  })
})

describe('<TableOfContents />', () => {
  it('lists the headings of the page and marks the one passed', () => {
    window.requestAnimationFrame = (callback) => {
      callback(0)
      return 0
    }
    draw(
      <div>
        <h2 id="install">Install</h2>
        <h3 id="props">Props</h3>
        <h2>No id</h2>
        <TableOfContents />
      </div>
    )
    const nav = screen.getByRole('navigation', { name: 'On this page' })
    const links = nav.querySelectorAll('a')
    expect(Array.from(links).map((link) => link.getAttribute('href'))).toEqual([
      '#install',
      '#props'
    ])
    document.getElementById('props')!.getBoundingClientRect = () =>
      ({ top: 10 }) as DOMRect
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(screen.getByRole('link', { name: 'Props' })).toHaveAttribute(
      'aria-current',
      'location'
    )
  })
})
