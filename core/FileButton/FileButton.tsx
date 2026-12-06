import React from 'react'
import Button from '../Button'
import type { ButtonProps } from '../Button'
import useFileDialog from '../use-file-dialog'

interface Props {
  // the files picked, always a list
  onChange?: (files: File[]) => void
  multiple?: boolean
  accept?: string
  capture?: string
}

export type FileButtonProps = Props & Omit<ButtonProps, keyof Props>

const FileButton = React.forwardRef<HTMLButtonElement, FileButtonProps>(
  ({ onChange, multiple = false, accept, capture, onClick, ...props }, ref) => {
    const { open } = useFileDialog({
      multiple,
      accept,
      capture,
      onChange: (files) => {
        if (files && files.length) onChange?.(Array.from(files))
      }
    })

    return (
      <Button
        ref={ref}
        {...props}
        onClick={(event) => {
          onClick?.(event)
          open()
        }}
      />
    )
  }
)

FileButton.displayName = 'BolioUIFileButton'
export default FileButton
