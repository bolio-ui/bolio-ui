import React from 'react'
import type { StoryFn, Meta } from '@storybook/react-vite'
import QRCode from '.'

export default {
  title: 'Data Display/QRCode',
  component: QRCode
} as Meta

export const Default: StoryFn = () => <QRCode value="https://bolio-ui.com" />
