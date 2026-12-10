import React from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './ChatSource.module.css'

interface Props {
  href: string
  // the name of the page; the site of href when missing
  title?: React.ReactNode
  // the number of the citation in the answer
  index?: number
  className?: string
}

type NativeAttrs = Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof Props
>
export type ChatSourceProps = Props & NativeAttrs

const siteOf = (href: string) => {
  try {
    return new URL(href).hostname.replace(/^www\./, '')
  } catch {
    return href
  }
}

const ChatSourceComponent = React.forwardRef<
  HTMLAnchorElement,
  ChatSourceProps
>(
  (
    {
      href,
      title,
      index,
      target = '_blank',
      rel = 'noopener noreferrer',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    return (
      <a
        ref={ref}
        href={href}
        target={target}
        rel={rel}
        className={useClasses(styles.source, className)}
        {...props}
        style={
          {
            '--source-color': theme.palette.accents_6,
            '--source-hover': theme.palette.foreground,
            '--source-bg': theme.palette.accents_1,
            '--source-border': theme.palette.border,
            '--source-index-bg': theme.palette.accents_2,
            '--source-focus': theme.palette.primary,
            fontSize: SCALES.font(0.75),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        {index !== undefined && <span className={styles.index}>{index}</span>}
        <span className={styles.title}>{title || siteOf(href)}</span>
      </a>
    )
  }
)

ChatSourceComponent.displayName = 'BolioUIChatSource'
const ChatSource = withScale(ChatSourceComponent)
export default ChatSource
