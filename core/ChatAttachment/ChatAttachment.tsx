import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './ChatAttachment.module.css'

interface Props {
  name: string
  // in bytes
  size?: number
  // the address of an image to show in place of the file type
  preview?: string
  // the file is still uploading
  loading?: boolean
  // shows a button to take the file out
  onRemove?: () => void
  removeLabel?: string
  loadingLabel?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type ChatAttachmentProps = Props & NativeAttrs

export const formatBytes = (bytes: number) => {
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit += 1
  }
  return `${unit === 0 ? value : Number(value.toFixed(1))} ${units[unit]}`
}

const ChatAttachmentComponent = React.forwardRef<
  HTMLDivElement,
  ChatAttachmentProps
>(
  (
    {
      name,
      size,
      preview,
      loading = false,
      onRemove,
      removeLabel = 'Remove',
      loadingLabel = 'Uploading',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const dot = name.lastIndexOf('.')
    const extension = dot > 0 ? name.slice(dot + 1).toUpperCase() : ''
    const details = [extension, size !== undefined ? formatBytes(size) : '']
      .filter(Boolean)
      .join(' · ')

    return (
      <div
        ref={ref}
        className={useClasses(styles.attachment, className)}
        aria-busy={loading || undefined}
        {...props}
        style={
          {
            '--attachment-color': theme.palette.foreground,
            '--attachment-muted': theme.palette.accents_5,
            '--attachment-bg': theme.palette.background,
            '--attachment-thumb': theme.palette.accents_2,
            '--attachment-border': theme.palette.border,
            '--attachment-focus': theme.palette.primary,
            '--attachment-radius': theme.layout.radius,
            fontSize: SCALES.font(0.875),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        <span className={styles.thumb}>
          {preview ? (
            <img src={preview} alt="" className={styles.image} />
          ) : (
            <span className={styles.type} aria-hidden="true">
              {extension.slice(0, 4) || 'FILE'}
            </span>
          )}
          {loading && <span className={styles.spinner} aria-hidden="true" />}
        </span>
        <span className={styles.info}>
          <span className={styles.name} title={name}>
            {name}
          </span>
          <span className={styles.details}>
            {loading ? loadingLabel : details}
          </span>
        </span>
        {onRemove && (
          <button
            type="button"
            className={styles.remove}
            aria-label={`${removeLabel} ${name}`}
            onClick={onRemove}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    )
  }
)

ChatAttachmentComponent.displayName = 'BolioUIChatAttachment'
const ChatAttachment = withScale(ChatAttachmentComponent)
export default ChatAttachment
