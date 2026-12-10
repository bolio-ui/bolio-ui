import React, { useState } from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import FloatingIndicator from '.'

export default {
  title: 'Utilities/FloatingIndicator',
  component: FloatingIndicator
} as Meta

const items = ['Day', 'Week', 'Month']

export const Default: StoryFn = () => {
  const [parent, setParent] = useState<HTMLDivElement | null>(null)
  const [buttons, setButtons] = useState<
    Record<string, HTMLButtonElement | null>
  >({})
  const [active, setActive] = useState('Day')
  return (
    <div
      ref={setParent}
      role="group"
      aria-label="View"
      style={{
        position: 'relative',
        display: 'inline-flex',
        padding: 4,
        borderRadius: 8,
        background: '#eee'
      }}
    >
      {items.map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={active === item}
          ref={(node) => {
            if (buttons[item] !== node)
              setButtons((all) => ({ ...all, [item]: node }))
          }}
          onClick={() => setActive(item)}
          style={{
            position: 'relative',
            zIndex: 1,
            padding: '6px 14px',
            border: 0,
            background: 'none',
            cursor: 'pointer'
          }}
        >
          {item}
        </button>
      ))}
      <FloatingIndicator target={buttons[active] ?? null} parent={parent} />
    </div>
  )
}
