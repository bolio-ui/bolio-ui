import type { StoryFn, Meta } from '@storybook/react-vite'
import DownloadTrigger from '.'
import Button from '../Button'

export default {
  title: 'Buttons/DownloadTrigger',
  component: DownloadTrigger
} as Meta

export const Default: StoryFn = () => (
  <DownloadTrigger
    data="id,name\n1,Ana"
    fileName="people.csv"
    mimeType="text/csv"
  >
    <Button>Download CSV</Button>
  </DownloadTrigger>
)
