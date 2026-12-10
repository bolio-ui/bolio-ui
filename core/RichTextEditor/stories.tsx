import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import RichTextEditor from '.'

export default {
  title: 'Data Entry/RichTextEditor',
  component: RichTextEditor
} as Meta

export const Default: StoryFn = () => (
  <RichTextEditor
    label="Release notes"
    placeholder="Write the release notes"
    initialValue="<h2>Version 2.0</h2><p>The editor <b>keeps</b> the styles you pick.</p>"
  />
)
