import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useUncontrolled from '../use-uncontrolled'
import Toolbar from '../Toolbar'
import Input from '../Input'
import Button from '../Button'
import styles from './RichTextEditor.module.css'

export type RichTextControl =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'heading2'
  | 'heading3'
  | 'bulletList'
  | 'orderedList'
  | 'quote'
  | 'link'

interface Props {
  // the content as HTML
  value?: string
  initialValue?: string
  onChange?: (html: string) => void
  // the buttons of the toolbar, in order
  controls?: RichTextControl[]
  placeholder?: string
  // accessible name of the text area
  label?: string
  disabled?: boolean
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type RichTextEditorProps = Props & NativeAttrs

const ALL: RichTextControl[] = [
  'bold',
  'italic',
  'underline',
  'strike',
  'heading2',
  'heading3',
  'bulletList',
  'orderedList',
  'quote',
  'link'
]

const icon = (path: React.ReactNode) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {path}
  </svg>
)

// what each button does: an inline style, a block or a list
const CONTROLS: Record<
  Exclude<RichTextControl, 'link'>,
  { label: string; command: string; block?: string; icon: React.ReactNode }
> = {
  bold: {
    label: 'Bold',
    command: 'bold',
    icon: icon(
      <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />
    )
  },
  italic: {
    label: 'Italic',
    command: 'italic',
    icon: icon(<path d="M19 4h-9M14 20H5M15 4 9 20" />)
  },
  underline: {
    label: 'Underline',
    command: 'underline',
    icon: icon(<path d="M6 4v6a6 6 0 0 0 12 0V4M4 20h16" />)
  },
  strike: {
    label: 'Strikethrough',
    command: 'strikeThrough',
    icon: icon(
      <path d="M16 4H9a3 3 0 0 0-2.83 4M14 12a4 4 0 0 1 0 8H6M4 12h16" />
    )
  },
  heading2: {
    label: 'Heading 2',
    command: 'formatBlock',
    block: 'h2',
    icon: icon(
      <path d="M4 12h8M4 18V6M12 18V6M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1" />
    )
  },
  heading3: {
    label: 'Heading 3',
    command: 'formatBlock',
    block: 'h3',
    icon: icon(
      <path d="M4 12h8M4 18V6M12 18V6M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2" />
    )
  },
  bulletList: {
    label: 'Bullet list',
    command: 'insertUnorderedList',
    icon: icon(<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />)
  },
  orderedList: {
    label: 'Numbered list',
    command: 'insertOrderedList',
    icon: icon(
      <path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
    )
  },
  quote: {
    label: 'Quote',
    command: 'formatBlock',
    block: 'blockquote',
    icon: icon(<path d="M17 6H3M21 12H8M21 18H8M3 12v6" />)
  }
}

const LINK_ICON = icon(
  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
)

// an address the link can open: http, https, mailto, tel or a path on the
// site, with https added when there is no scheme. null for anything else,
// such as javascript:
export const toHref = (text: string): string | null => {
  const url = text.trim()
  if (!url) return null
  if (/^(\/|#)/.test(url)) return url
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return null
  return `https://${url}`
}

// a browser leaves a lone line break when everything is deleted
const clean = (html: string) =>
  html === '<br>' || html === '<p><br></p>' ? '' : html

const exec = (command: string, argument?: string) =>
  typeof document.execCommand === 'function' &&
  document.execCommand(command, false, argument)

const RichTextEditorComponent = React.forwardRef<
  HTMLDivElement,
  RichTextEditorProps
>(
  (
    {
      value: customValue,
      initialValue,
      onChange,
      controls = ALL,
      placeholder,
      label = 'Editor',
      disabled = false,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const editor = useRef<HTMLDivElement | null>(null)
    const range = useRef<Range | null>(null)
    const [active, setActive] = useState<string[]>([])
    const [linkOpen, setLinkOpen] = useState(false)
    const [linkText, setLinkText] = useState('')
    const [value, setValue] = useUncontrolled<string>({
      value: customValue,
      defaultValue: initialValue,
      finalValue: '',
      onChange
    })

    // the HTML is written only when it differs, so the caret stays in place
    // while typing
    useLayoutEffect(() => {
      const element = editor.current
      if (element && clean(element.innerHTML) !== value)
        element.innerHTML = value
    }, [value])

    // remember the selection in the editor, for the buttons and the link
    // field, and light the buttons of the styles under it
    useEffect(() => {
      const update = () => {
        const selection = document.getSelection()
        if (!selection?.rangeCount || !editor.current) return
        const current = selection.getRangeAt(0)
        if (!editor.current.contains(current.commonAncestorContainer)) return
        range.current = current.cloneRange()
        if (typeof document.queryCommandState !== 'function') return
        const block = String(
          document.queryCommandValue?.('formatBlock') ?? ''
        ).toLowerCase()
        setActive(
          Object.entries(CONTROLS)
            .filter(([, control]) =>
              control.block
                ? control.block === block
                : document.queryCommandState(control.command)
            )
            .map(([name]) => name)
        )
      }
      document.addEventListener('selectionchange', update)
      return () => document.removeEventListener('selectionchange', update)
    }, [])

    const restore = () => {
      editor.current?.focus()
      const selection = document.getSelection()
      if (range.current && selection) {
        selection.removeAllRanges()
        selection.addRange(range.current)
      }
    }

    const sync = () => {
      const element = editor.current
      if (!element) return
      // Chrome puts a new list inside the paragraph, which is not valid HTML,
      // and leaves an empty style when a style is taken off
      const wrapped = element.querySelectorAll('p > ul, p > ol')
      if (wrapped.length) {
        // moving the list collapses the selection, so it is put back after
        const selection = document.getSelection()
        const saved = selection?.rangeCount
          ? selection.getRangeAt(0).cloneRange()
          : null
        const points = saved && [
          saved.startContainer,
          saved.startOffset,
          saved.endContainer,
          saved.endOffset
        ]
        wrapped.forEach((list) =>
          list.parentElement?.replaceWith(
            ...Array.from(list.parentElement.childNodes)
          )
        )
        if (selection && points) {
          const next = document.createRange()
          next.setStart(points[0] as Node, points[1] as number)
          next.setEnd(points[2] as Node, points[3] as number)
          selection.removeAllRanges()
          selection.addRange(next)
        }
      }
      element
        .querySelectorAll('[style=""]')
        .forEach((node) => node.removeAttribute('style'))
      setValue(clean(element.innerHTML))
    }

    const run = (name: Exclude<RichTextControl, 'link'>) => {
      const control = CONTROLS[name]
      restore()
      exec('defaultParagraphSeparator', 'p')
      if (control.block)
        exec('formatBlock', active.includes(name) ? 'p' : `<${control.block}>`)
      else exec(control.command)
      sync()
    }

    const applyLink = (event: React.FormEvent) => {
      event.preventDefault()
      const href = toHref(linkText)
      if (!href) return
      restore()
      if (document.getSelection()?.isCollapsed) {
        const anchor = document.createElement('a')
        anchor.href = href
        anchor.textContent = linkText.trim()
        exec('insertHTML', anchor.outerHTML)
      } else exec('createLink', href)
      setLinkOpen(false)
      setLinkText('')
      sync()
    }

    const removeLink = () => {
      restore()
      exec('unlink')
      setLinkOpen(false)
      sync()
    }

    const rootStyle = {
      '--rte-border': theme.palette.border,
      '--rte-focus': theme.palette.accents_5,
      '--rte-muted': theme.palette.accents_4,
      '--rte-hover': theme.palette.accents_2,
      '--rte-quote': theme.palette.accents_3,
      '--rte-radius': theme.layout.radius,
      '--rte-link': theme.palette.link,
      width: SCALES.width(1, '100%'),
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    return (
      <div
        {...props}
        ref={ref}
        className={useClasses(styles.root, className)}
        style={rootStyle}
        data-disabled={disabled || undefined}
      >
        {!disabled && (
          <Toolbar
            aria-label="Formatting"
            className={styles.toolbar}
            onMouseDown={(event) => {
              // a click on a button keeps the selection in the text
              if ((event.target as HTMLElement).closest('button'))
                event.preventDefault()
            }}
          >
            {controls.map((name, index) => {
              const separator = index > 0 &&
                ['heading2', 'bulletList', 'link'].includes(name) && (
                  <Toolbar.Separator />
                )
              if (name === 'link')
                return (
                  <React.Fragment key={name}>
                    {separator}
                    <button
                      type="button"
                      className={styles.button}
                      aria-label="Link"
                      title="Link"
                      aria-expanded={linkOpen}
                      onClick={() => setLinkOpen(!linkOpen)}
                    >
                      {LINK_ICON}
                    </button>
                  </React.Fragment>
                )
              const control = CONTROLS[name]
              return (
                <React.Fragment key={name}>
                  {separator}
                  <button
                    type="button"
                    className={styles.button}
                    aria-label={control.label}
                    title={control.label}
                    aria-pressed={active.includes(name)}
                    onClick={() => run(name)}
                  >
                    {control.icon}
                  </button>
                </React.Fragment>
              )
            })}
          </Toolbar>
        )}
        {linkOpen && !disabled && (
          <form className={styles.link} onSubmit={applyLink}>
            <Input
              aria-label="Link address"
              placeholder="https://"
              value={linkText}
              onChange={(event) => setLinkText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Escape') return
                setLinkOpen(false)
                restore()
              }}
              autoFocus
              scale={2 / 3}
              width="100%"
            />
            <Button htmlType="submit" auto scale={2 / 3} type="secondary">
              Apply
            </Button>
            <Button auto scale={2 / 3} onClick={removeLink}>
              Remove
            </Button>
          </form>
        )}
        <div
          ref={editor}
          className={styles.content}
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          aria-disabled={disabled || undefined}
          contentEditable={!disabled}
          suppressContentEditableWarning
          data-placeholder={placeholder}
          data-empty={!value || undefined}
          tabIndex={disabled ? -1 : 0}
          onInput={sync}
          onBlur={sync}
          onPaste={(event) => {
            // pasted text comes in plain, without the styles of the page it
            // came from
            event.preventDefault()
            exec('insertText', event.clipboardData.getData('text/plain'))
            sync()
          }}
        />
      </div>
    )
  }
)

RichTextEditorComponent.displayName = 'BolioUIRichTextEditor'
const RichTextEditor = withScale(RichTextEditorComponent)
export default RichTextEditor
