import React, { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { BolioUIProvider, FloatingIndicator } from '..'

const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height }) as DOMRect

function Row() {
  const [parent, setParent] = useState<HTMLDivElement | null>(null)
  const [targets, setTargets] = useState<HTMLButtonElement[]>([])
  const [active, setActive] = useState(0)
  return (
    <div ref={setParent} data-testid="parent">
      {['A', 'B'].map((label, index) => (
        <button
          key={label}
          type="button"
          ref={(node) => {
            if (node && !targets.includes(node))
              setTargets((all) => {
                const next = [...all]
                next[index] = node
                return next
              })
          }}
          onClick={() => setActive(index)}
        >
          {label}
        </button>
      ))}
      <FloatingIndicator
        data-testid="indicator"
        target={targets[active] ?? null}
        parent={parent}
      />
    </div>
  )
}

describe('<FloatingIndicator />', () => {
  beforeEach(() => {
    window.requestAnimationFrame = (callback) => {
      callback(0)
      return 0
    }
    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      if (this.dataset.testid === 'parent') return rect(100, 50, 300, 40)
      return this.textContent === 'A'
        ? rect(104, 54, 60, 32)
        : rect(170, 54, 80, 32)
    }
  })

  it('covers the target and follows it to the next one', () => {
    render(
      <BolioUIProvider>
        <Row />
      </BolioUIProvider>
    )
    const indicator = screen.getByTestId('indicator')
    expect(indicator).toHaveAttribute('aria-hidden', 'true')
    expect(indicator.style.transform).toBe('translate(4px, 4px)')
    expect(indicator.style.width).toBe('60px')
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'B' }))
    })
    expect(indicator.style.transform).toBe('translate(70px, 4px)')
    expect(indicator.style.width).toBe('80px')
  })

  it('draws nothing without a target', () => {
    render(
      <BolioUIProvider>
        <FloatingIndicator data-testid="none" target={null} parent={null} />
      </BolioUIProvider>
    )
    expect(screen.queryByTestId('none')).not.toBeInTheDocument()
  })
})
