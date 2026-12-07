import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import Kanban from '.'

export default {
  title: 'Data Display/Kanban',
  component: Kanban
} as Meta

export const Default: StoryFn = () => (
  <Kanban
    initialValue={[
      {
        id: 'todo',
        title: 'To do',
        cards: [
          { id: 'a', content: 'Write the release notes' },
          { id: 'b', content: 'Review the open pull requests' }
        ]
      },
      {
        id: 'doing',
        title: 'In progress',
        cards: [{ id: 'c', content: 'Fix the focus ring on Menubar' }]
      },
      { id: 'done', title: 'Done', cards: [] }
    ]}
  />
)
