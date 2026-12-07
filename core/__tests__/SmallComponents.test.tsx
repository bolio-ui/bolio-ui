import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  AspectRatio,
  BolioUIProvider,
  DownloadTrigger,
  Field,
  FileButton,
  Input,
  NativeSelect,
  RangeSlider,
  ScrollShadow,
  ThemeIcon
} from '..'

// jsdom has no PointerEvent, and a plain Event drops clientX and button
if (!window.PointerEvent)
  window.PointerEvent = class extends MouseEvent {} as typeof PointerEvent

const draw = (node: React.ReactElement) =>
  render(<BolioUIProvider>{node}</BolioUIProvider>)

describe('<RangeSlider />', () => {
  it('names both thumbs and keeps the lower one under the upper one', () => {
    const onChange = jest.fn()
    draw(<RangeSlider initialValue={[20, 80]} onChange={onChange} />)
    const [low, high] = screen.getAllByRole('slider')
    expect(low).toHaveAttribute('aria-label', 'Minimum')
    expect(low).toHaveAttribute('aria-valuenow', '20')
    expect(low).toHaveAttribute('aria-valuemax', '80')
    expect(high).toHaveAttribute('aria-label', 'Maximum')
    expect(high).toHaveAttribute('aria-valuemin', '20')

    fireEvent.keyDown(low, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith([21, 80])
    fireEvent.keyDown(low, { key: 'End' })
    expect(onChange).toHaveBeenLastCalledWith([80, 80])
    fireEvent.keyDown(high, { key: 'Home' })
    expect(high).toHaveAttribute('aria-valuenow', '80')
  })

  it('follows the value when controlled and ignores keys when disabled', () => {
    const onChange = jest.fn()
    const { rerender } = draw(
      <RangeSlider value={[10, 30]} onChange={onChange} />
    )
    const [low] = screen.getAllByRole('slider')
    fireEvent.keyDown(low, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith([11, 30])
    expect(low).toHaveAttribute('aria-valuenow', '10')
    rerender(
      <BolioUIProvider>
        <RangeSlider value={[40, 60]} disabled onChange={onChange} />
      </BolioUIProvider>
    )
    expect(low).toHaveAttribute('aria-valuenow', '40')
    onChange.mockClear()
    fireEvent.keyDown(low, { key: 'ArrowRight' })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('moves the closer thumb when the rail is pressed', () => {
    const onChange = jest.fn()
    draw(
      <RangeSlider
        data-testid="range"
        initialValue={[20, 80]}
        onChange={onChange}
      />
    )
    const rail = screen.getByTestId('range')
    rail.getBoundingClientRect = () =>
      ({ left: 0, right: 100, width: 100 }) as DOMRect
    fireEvent.pointerDown(rail, { clientX: 70, button: 0 })
    expect(onChange).toHaveBeenLastCalledWith([20, 70])
    fireEvent.pointerMove(rail, { clientX: 90 })
    expect(onChange).toHaveBeenLastCalledWith([20, 90])
    fireEvent.pointerUp(rail)
    fireEvent.pointerMove(rail, { clientX: 50 })
    expect(onChange).toHaveBeenCalledTimes(2)
  })
})

describe('<NativeSelect />', () => {
  it('is a native select that reports the choice', () => {
    const onChange = jest.fn()
    draw(
      <NativeSelect aria-label="Country" defaultValue="br" onChange={onChange}>
        <option value="br">Brazil</option>
        <option value="pt">Portugal</option>
      </NativeSelect>
    )
    const select = screen.getByRole('combobox', { name: 'Country' })
    expect(select.tagName).toBe('SELECT')
    fireEvent.change(select, { target: { value: 'pt' } })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(select).toHaveValue('pt')
  })
})

describe('<AspectRatio />', () => {
  it('sets the ratio on the frame', () => {
    draw(
      <AspectRatio ratio={16 / 9} data-testid="frame">
        <div>Content</div>
      </AspectRatio>
    )
    expect(
      screen.getByTestId('frame').style.getPropertyValue('--aspect-ratio')
    ).toBe(String(16 / 9))
  })
})

describe('<ThemeIcon />', () => {
  it('renders its icon', () => {
    draw(
      <ThemeIcon type="success" rounded>
        <svg data-testid="icon" />
      </ThemeIcon>
    )
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })
})

describe('<FileButton />', () => {
  it('opens the file dialog and reports the picked files as a list', () => {
    const onChange = jest.fn()
    const click = jest
      .spyOn(HTMLInputElement.prototype, 'click')
      .mockImplementation(function (this: HTMLInputElement) {
        Object.defineProperty(this, 'files', {
          value: [new File(['a'], 'a.png')],
          configurable: true
        })
        this.dispatchEvent(new Event('change'))
      })
    draw(
      <FileButton accept="image/*" onChange={onChange}>
        Upload
      </FileButton>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Upload' }))
    expect(click).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0][0].name).toBe('a.png')
    click.mockRestore()
  })
})

describe('<DownloadTrigger />', () => {
  it('downloads the data from the click of its child', () => {
    const create = jest.fn(() => 'blob:file')
    const revoke = jest.fn()
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke })
    const anchorClick = jest
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined)
    const onClick = jest.fn()
    draw(
      <DownloadTrigger data="id,name" fileName="people.csv" mimeType="text/csv">
        <button type="button" onClick={onClick}>
          Download
        </button>
      </DownloadTrigger>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Download' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(create).toHaveBeenCalledTimes(1)
    expect(anchorClick).toHaveBeenCalledTimes(1)
    anchorClick.mockRestore()
  })
})

describe('<ScrollShadow />', () => {
  it('is a focusable scroll region', () => {
    draw(<ScrollShadow data-testid="scroll">Content</ScrollShadow>)
    expect(screen.getByTestId('scroll')).toHaveAttribute('tabindex', '0')
  })

  it('scrolls a sideways area with the wheel until an end', () => {
    draw(
      <ScrollShadow data-testid="row" orientation="horizontal">
        Content
      </ScrollShadow>
    )
    const row = screen.getByTestId('row')
    Object.defineProperty(row, 'scrollWidth', { value: 300 })
    Object.defineProperty(row, 'clientWidth', { value: 100 })
    const wheel = (deltaY: number) => {
      const event = new WheelEvent('wheel', { deltaY, cancelable: true })
      row.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(wheel(150)).toBe(true)
    expect(row.scrollLeft).toBe(150)
    expect(wheel(100)).toBe(true)
    expect(row.scrollLeft).toBe(200)
    // at the end the page scrolls instead
    expect(wheel(50)).toBe(false)
  })
})

describe('<Field />', () => {
  it('ties the label, description and error to the control', () => {
    draw(
      <Field
        label="Email"
        description="We send the receipt here."
        error="Enter a valid email"
        required
      >
        <Input />
      </Field>
    )
    const input = screen.getByLabelText(/Email/)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-required', 'true')
    const described = input.getAttribute('aria-describedby') || ''
    expect(described.split(' ')).toHaveLength(2)
    expect(document.getElementById(described.split(' ')[0])).toHaveTextContent(
      'We send the receipt here.'
    )
    expect(document.getElementById(described.split(' ')[1])).toHaveTextContent(
      'Enter a valid email'
    )
  })
})
