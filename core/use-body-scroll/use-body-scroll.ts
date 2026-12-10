import type { Dispatch, RefObject, SetStateAction } from 'react'
import { useEffect, useRef, useState } from 'react'

export type ElementStackItem = {
  overflow: string
  paddingRight: string
  // how many hooks hold the lock, so stacked modals release it together
  count: number
}

export type BodyScrollOptions = {
  scrollLayer?: boolean
  delayReset?: number
}

const defaultOptions: BodyScrollOptions = {
  scrollLayer: false,
  delayReset: 0
}

const elementStack = new Map<HTMLElement, ElementStackItem>()

const getOwnerPaddingRight = (element: Element): number => {
  const owner = element?.ownerDocument || document
  const view = owner.defaultView || window
  return Number.parseInt(view.getComputedStyle(element).paddingRight, 10) || 0
}

const getOwnerScrollbarWidth = (element: Element): number => {
  const doc = element?.ownerDocument || document
  return Math.abs(window.innerWidth - doc.documentElement.clientWidth)
}

const lock = (el: HTMLElement) => {
  const store = elementStack.get(el)
  if (store) {
    store.count += 1
    return
  }
  const paddingRight = getOwnerPaddingRight(el)
  const scrollbarWidth = getOwnerScrollbarWidth(el)
  elementStack.set(el, {
    overflow: el.style.overflow,
    paddingRight: el.style.paddingRight,
    count: 1
  })
  el.style.overflow = 'hidden'
  el.style.paddingRight = `${paddingRight + scrollbarWidth}px`
}

// the styles come back when the last hook lets go, after the delay of the
// closing animation, unless another lock came in the meantime
const unlock = (el: HTMLElement, delay: number) => {
  const store = elementStack.get(el)
  if (!store) return
  store.count -= 1
  if (store.count > 0) return
  window.setTimeout(() => {
    if (elementStack.get(el) !== store || store.count > 0) return
    el.style.overflow = store.overflow
    el.style.paddingRight = store.paddingRight
    elementStack.delete(el)
  }, delay)
}

function useBodyScroll(
  elementRef?: RefObject<HTMLElement | null> | null,
  options?: BodyScrollOptions
): [boolean, Dispatch<SetStateAction<boolean>>] {
  // The page body is the target when there is no ref. Hooks run on the
  // server too, where there is no document: it is only read in the effect.
  const bodyRef = useRef<HTMLElement | null>(null)
  const elRef = elementRef || bodyRef
  const [hidden, setHidden] = useState<boolean>(false)
  const { delayReset = 0 } = { ...defaultOptions, ...(options || {}) }

  useEffect(() => {
    if (!elementRef && !bodyRef.current) bodyRef.current = document.body
    const el = elRef?.current
    if (!el || !hidden) return
    lock(el)
    // also runs when the owner unmounts while still locked, such as a modal
    // removed from the page without being closed first
    return () => unlock(el, delayReset)
  }, [hidden, elRef, elementRef, delayReset])

  return [hidden, setHidden]
}

export default useBodyScroll
