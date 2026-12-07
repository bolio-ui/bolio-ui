import DownloadTrigger from '.'
import Button from '../Button'

export default function Example() {
  return (
    <DownloadTrigger
      data="id,name\n1,Ana"
      fileName="people.csv"
      mimeType="text/csv"
    >
      <Button>Download CSV</Button>
    </DownloadTrigger>
  )
}
