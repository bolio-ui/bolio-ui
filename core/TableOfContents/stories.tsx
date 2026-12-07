import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import TableOfContents from '.'

export default {
  title: 'Navigation/TableOfContents',
  component: TableOfContents
} as Meta

export const Default: StoryFn = () => (
  <TableOfContents
    headings={[
      { id: 'install', label: 'Install', level: 2 },
      { id: 'usage', label: 'Usage', level: 2 },
      { id: 'props', label: 'Props', level: 3 }
    ]}
  />
)
