import React from 'react'
import Input from '../Input'
import type { InputProps } from '../Input'
import useUncontrolled from '../use-uncontrolled'
import { applyMask } from '../use-mask/use-mask'

interface Props {
  // # is a digit, A is a letter, * is a letter or a digit, anything else is
  // written by the field
  mask: string
  value?: string
  initialValue?: string
  // called with the text as the field shows it, mask included
  onChange?: (value: string) => void
}

export type MaskInputProps = Props & Omit<InputProps, keyof Props>

const MaskInputComponent = React.forwardRef<HTMLInputElement, MaskInputProps>(
  (
    {
      mask,
      value: customValue,
      initialValue = '',
      onChange,
      placeholder,
      ...props
    },
    ref
  ) => {
    const [value, setValue] = useUncontrolled<string>({
      value: customValue,
      defaultValue: applyMask(initialValue, mask),
      finalValue: '',
      onChange
    })
    // a mask with only digits opens the number keyboard on phones
    const digitsOnly = !/[A*]/.test(mask)

    return (
      <Input
        inputMode={digitsOnly ? 'numeric' : undefined}
        {...props}
        ref={ref}
        placeholder={placeholder ?? mask.replace(/[#A*]/g, '_')}
        value={applyMask(value, mask)}
        onChange={(event) => setValue(applyMask(event.target.value, mask))}
      />
    )
  }
)

MaskInputComponent.displayName = 'BolioUIMaskInput'
export default MaskInputComponent
