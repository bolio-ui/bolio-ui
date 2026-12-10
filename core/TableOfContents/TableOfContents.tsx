import React, { useEffect, useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './TableOfContents.module.css'

export interface TableOfContentsHeading {
  id: string
  label: string
  // 2 for h2, 3 for h3 and so on
  level: number
}

interface Props {
  // the headings to list, read from the page when not given
  headings?: TableOfContentsHeading[]
  // the headings to read from the page; they need an id
  selector?: string
  // a heading counts as passed when its top is this many pixels from the top
  // of the window, the height of a fixed header for example
  offset?: number
  // accessible name of the navigation
  label?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLElement>, keyof Props>
export type TableOfContentsProps = Props & NativeAttrs

const read = (selector: string): TableOfContentsHeading[] =>
  Array.from(document.querySelectorAll<HTMLElement>(selector))
    .filter((element) => element.id)
    .map((element) => ({
      id: element.id,
      label: element.textContent?.trim() ?? '',
      level: Number(element.tagName.slice(1)) || 2
    }))

const TableOfContentsComponent = React.forwardRef<
  HTMLElement,
  TableOfContentsProps
>(
  (
    {
      headings: customHeadings,
      selector = 'h2[id], h3[id]',
      offset = 80,
      label = 'On this page',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const [found, setFound] = useState<TableOfContentsHeading[]>([])
    const [active, setActive] = useState<string | null>(null)
    const headings = customHeadings ?? found

    useEffect(() => {
      if (!customHeadings) setFound(read(selector))
    }, [customHeadings, selector])

    // the active heading is the last one whose top passed the offset
    useEffect(() => {
      let frame = 0
      const update = () => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          let current: string | null = headings[0]?.id ?? null
          headings.forEach(({ id }) => {
            const element = document.getElementById(id)
            if (element && element.getBoundingClientRect().top <= offset)
              current = id
          })
          setActive(current)
        })
      }
      update()
      window.addEventListener('scroll', update, { passive: true })
      window.addEventListener('resize', update)
      return () => {
        cancelAnimationFrame(frame)
        window.removeEventListener('scroll', update)
        window.removeEventListener('resize', update)
      }
    }, [headings, offset])

    const top = Math.min(...headings.map((heading) => heading.level))

    const navStyle = {
      '--toc-color': theme.palette.accents_5,
      '--toc-active': theme.palette.foreground,
      '--toc-line': theme.palette.border,
      '--toc-mark': theme.palette.foreground,
      '--toc-focus': theme.palette.primary,
      fontSize: SCALES.font(0.875),
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    const navClass = useClasses(className)

    if (!headings.length) return null

    return (
      <nav
        ref={ref}
        aria-label={label}
        className={navClass}
        style={navStyle}
        {...props}
      >
        <ul className={styles.list}>
          {headings.map((heading) => (
            <li key={heading.id} className={styles.item}>
              <a
                href={`#${heading.id}`}
                className={styles.link}
                style={{
                  paddingInlineStart: `${(heading.level - top) * 0.75 + 0.75}em`
                }}
                aria-current={active === heading.id ? 'location' : undefined}
              >
                {heading.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    )
  }
)

TableOfContentsComponent.displayName = 'BolioUITableOfContents'
const TableOfContents = withScale(TableOfContentsComponent)
export default TableOfContents
