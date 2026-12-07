import { createContext, useContext } from 'react'

export interface ToggleGroupConfig {
  pressed: (value: string) => boolean
  toggle: (value: string) => void
  disabled: boolean
}

export const ToggleGroupContext = createContext<ToggleGroupConfig>({
  pressed: () => false,
  toggle: () => undefined,
  disabled: false
})

export const useToggleGroupContext = () => useContext(ToggleGroupContext)
