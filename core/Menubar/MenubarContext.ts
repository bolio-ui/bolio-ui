import { createContext } from 'react'

export interface MenubarConfig {
  // the id of the menu that is open
  active: string | null
  setActive: (next: (current: string | null) => string | null) => void
}

export const MenubarContext = createContext<MenubarConfig | null>(null)
