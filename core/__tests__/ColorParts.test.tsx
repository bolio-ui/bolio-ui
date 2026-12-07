import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  AlphaSlider,
  BolioUIProvider,
  ColorArea,
  ColorSwatchPicker,
  HueSlider
} from '..'

if (!window.PointerEvent)
  window.PointerEvent = class extends MouseEvent {} as typeof PointerEvent

const draw = (node: React.ReactElement) =>
  render(<BolioUIProvider>{node}</BolioUIProvider>)

describe('<ColorArea />', () => {
  it('moves the saturation and brightness with the keys and the pointer', () => {
    const onChange = jest.fn()
    draw(
      <ColorArea
        data-testid="area"
        initialValue="#ff0000"
        onChange={onChange}
      />
    )
    const thumb = screen.getByRole('slider', {
      name: 'Saturation and brightness'
    })
    expect(thumb).toHaveAttribute('aria-valuenow', '100')
    fireEvent.keyDown(thumb, { key: 'ArrowDown', shiftKey: true })
    expect(onChange).toHaveBeenLastCalledWith('#e60000')

    const area = screen.getByTestId('area')
    area.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect
    fireEvent.pointerDown(area, { clientX: 0, clientY: 0, button: 0 })
    expect(onChange).toHaveBeenLastCalledWith('#ffffff')
  })

  it('takes the hue from the hue prop', () => {
    const onChange = jest.fn()
    draw(<ColorArea value="#ffffff" hue={120} onChange={onChange} />)
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' })
    // one step of saturation on the green hue
    expect(onChange).toHaveBeenLastCalledWith('#fcfffc')
  })
})

describe('<HueSlider /> and <AlphaSlider />', () => {
  it('report the hue in degrees and the opacity from 0 to 1', () => {
    const onHue = jest.fn()
    const onAlpha = jest.fn()
    draw(
      <>
        <HueSlider onChange={onHue} />
        <AlphaSlider initialValue={0.5} onChange={onAlpha} />
      </>
    )
    fireEvent.change(screen.getByRole('slider', { name: 'Hue' }), {
      target: { value: '200' }
    })
    expect(onHue).toHaveBeenCalledWith(200)
    const alpha = screen.getByRole('slider', { name: 'Opacity' })
    expect(alpha).toHaveAttribute('aria-valuetext', '50%')
    fireEvent.change(alpha, { target: { value: '25' } })
    expect(onAlpha).toHaveBeenCalledWith(0.25)
  })
})

describe('<ColorSwatchPicker />', () => {
  it('marks the chosen color', () => {
    const onChange = jest.fn()
    draw(
      <ColorSwatchPicker
        aria-label="Color"
        colors={['#000000', '#ffffff']}
        getLabel={(color) => (color === '#000000' ? 'Black' : 'White')}
        onChange={onChange}
      />
    )
    const white = screen.getByRole('button', { name: 'White' })
    fireEvent.click(white)
    expect(onChange).toHaveBeenCalledWith('#ffffff')
    expect(white).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Black' })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
  })
})
