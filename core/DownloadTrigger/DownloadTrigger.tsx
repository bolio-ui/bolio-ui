import React from 'react'

interface Props {
  // text, or a Blob for anything else
  data: string | Blob
  fileName: string
  // type of the file when data is text
  mimeType?: string
  // the element that starts the download, such as a Button
  children: React.ReactElement<{ onClick?: (event: React.MouseEvent) => void }>
}

export type DownloadTriggerProps = Props

function DownloadTrigger({
  data,
  fileName,
  mimeType = 'text/plain',
  children
}: DownloadTriggerProps) {
  const download = () => {
    const blob =
      typeof data === 'string' ? new Blob([data], { type: mimeType }) : data
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return React.cloneElement(children, {
    onClick: (event: React.MouseEvent) => {
      children.props.onClick?.(event)
      download()
    }
  })
}

DownloadTrigger.displayName = 'BolioUIDownloadTrigger'
export default DownloadTrigger
