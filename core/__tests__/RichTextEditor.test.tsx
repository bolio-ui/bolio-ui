import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { BolioUIProvider, RichTextEditor } from '..'
import { toHref } from '../RichTextEditor/RichTextEditor'

const draw = (node: React.ReactElement) =>
  render(<BolioUIProvider>{node}</BolioUIProvider>)

describe('<RichTextEditor />', () => {
  let execCommand: jest.Mock
  beforeEach(() => {
    execCommand = jest.fn(() => true)
    document.execCommand = execCommand
  })

  it('shows the HTML and reports what is typed', () => {
    const onChange = jest.fn()
    draw(
      <RichTextEditor
        label="Notes"
        initialValue="<p>Hello</p>"
        onChange={onChange}
      />
    )
    const box = screen.getByRole('textbox', { name: 'Notes' })
    expect(box.innerHTML).toBe('<p>Hello</p>')
    box.innerHTML = '<p>Hello <b>there</b></p>'
    fireEvent.input(box)
    expect(onChange).toHaveBeenLastCalledWith('<p>Hello <b>there</b></p>')
    // the parser never nests a list in a paragraph, but the editing of
    // Chrome does
    const paragraph = document.createElement('p')
    paragraph.innerHTML = '<li style="">Item</li>'
    const list = document.createElement('ul')
    list.append(...paragraph.childNodes)
    paragraph.append(list)
    box.replaceChildren(paragraph)
    fireEvent.input(box)
    expect(onChange).toHaveBeenLastCalledWith('<ul><li>Item</li></ul>')
    box.innerHTML = '<br>'
    fireEvent.input(box)
    expect(onChange).toHaveBeenLastCalledWith('')
  })

  it('follows the value when controlled', () => {
    const { rerender } = draw(<RichTextEditor value="<p>One</p>" />)
    rerender(
      <BolioUIProvider>
        <RichTextEditor value="<p>Two</p>" />
      </BolioUIProvider>
    )
    expect(screen.getByRole('textbox').innerHTML).toBe('<p>Two</p>')
  })

  it('runs the command of each button', () => {
    draw(<RichTextEditor />)
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }))
    expect(execCommand).toHaveBeenCalledWith('bold', false, undefined)
    fireEvent.click(screen.getByRole('button', { name: 'Heading 2' }))
    expect(execCommand).toHaveBeenCalledWith('formatBlock', false, '<h2>')
    fireEvent.click(screen.getByRole('button', { name: 'Numbered list' }))
    expect(execCommand).toHaveBeenCalledWith(
      'insertOrderedList',
      false,
      undefined
    )
  })

  it('shows only the chosen controls and none when disabled', () => {
    const { rerender } = draw(<RichTextEditor controls={['bold', 'link']} />)
    expect(screen.getAllByRole('button')).toHaveLength(2)
    rerender(
      <BolioUIProvider>
        <RichTextEditor disabled />
      </BolioUIProvider>
    )
    expect(screen.queryByRole('toolbar')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveAttribute(
      'contenteditable',
      'false'
    )
  })

  it('adds a link from the field and refuses a script address', () => {
    draw(<RichTextEditor />)
    fireEvent.click(screen.getByRole('button', { name: 'Link' }))
    const field = screen.getByRole('textbox', { name: 'Link address' })
    fireEvent.change(field, { target: { value: 'javascript:alert(1)' } })
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
    expect(execCommand).not.toHaveBeenCalledWith(
      'createLink',
      expect.anything(),
      expect.anything()
    )
    expect(execCommand).not.toHaveBeenCalledWith(
      'insertHTML',
      expect.anything(),
      expect.anything()
    )
    fireEvent.change(field, { target: { value: 'bolio-ui.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
    expect(
      execCommand.mock.calls.some(([, , html]) =>
        String(html).includes('href="https://bolio-ui.com"')
      )
    ).toBe(true)
    expect(
      screen.queryByRole('textbox', { name: 'Link address' })
    ).not.toBeInTheDocument()
  })

  it('pastes plain text', () => {
    draw(<RichTextEditor />)
    fireEvent.paste(screen.getByRole('textbox'), {
      clipboardData: { getData: () => 'plain' }
    })
    expect(execCommand).toHaveBeenCalledWith('insertText', false, 'plain')
  })
})

describe('toHref', () => {
  it('keeps safe addresses and adds https', () => {
    expect(toHref('example.com')).toBe('https://example.com')
    expect(toHref('http://a.b')).toBe('http://a.b')
    expect(toHref('mailto:a@b.c')).toBe('mailto:a@b.c')
    expect(toHref('/docs')).toBe('/docs')
    expect(toHref('javascript:alert(1)')).toBeNull()
    expect(toHref('data:text/html,x')).toBeNull()
    expect(toHref('  ')).toBeNull()
  })
})
