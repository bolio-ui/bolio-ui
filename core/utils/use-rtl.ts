import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

// true while the element is laid out right to left, kept up to date when dir
// changes anywhere on the page
const useRtl = (ref: RefObject<HTMLElement | null>): boolean => {
  const [rtl, setRtl] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const read = () => setRtl(getComputedStyle(element).direction === 'rtl')
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dir'],
      subtree: true
    })
    return () => observer.disconnect()
  }, [ref])

  return rtl
}

export default useRtl
