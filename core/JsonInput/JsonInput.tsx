import React, { useState } from 'react'
import Textarea from '../Textarea'
import type { TextareaProps } from '../Textarea'
import useTheme from '../use-theme'
import useUncontrolled from '../use-uncontrolled'

interface Props {
  value?: string
  initialValue?: string
  onChange?: (value: string) => void
  // rewrites valid JSON with indentation when the field loses the focus
  formatOnBlur?: boolean
  // spaces of each level when formatting
  indent?: number
  // shown under the field when the text is not valid JSON
  validationError?: string
}

export type JsonInputProps = Props &
  Omit<TextareaProps, keyof Props | 'error' | 'errorMessage'>

// true for an empty field or text that JSON.parse reads
export const isValidJson = (text: string) => {
  if (!text.trim()) return true
  try {
    JSON.parse(text)
    return true
  } catch {
    return false
  }
}

const JsonInputComponent = React.forwardRef<
  HTMLTextAreaElement,
  JsonInputProps
>(
  (
    {
      value: customValue,
      initialValue = '',
      onChange,
      formatOnBlur = true,
      indent = 2,
      validationError = 'This is not valid JSON. Check the commas, quotes and brackets.',
      onBlur,
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const [value, setValue] = useUncontrolled<string>({
      value: customValue,
      defaultValue: initialValue,
      finalValue: '',
      onChange
    })
    // the error waits for the field to lose the focus, not to show while typing
    const [invalid, setInvalid] = useState(false)

    return (
      <Textarea
        spellCheck={false}
        autoComplete="off"
        {...props}
        ref={ref}
        value={value}
        error={invalid}
        errorMessage={invalid ? validationError : undefined}
        style={{ fontFamily: theme.font.mono, ...style }}
        onChange={(event) => {
          setValue(event.target.value)
          if (invalid && isValidJson(event.target.value)) setInvalid(false)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          const valid = isValidJson(value)
          setInvalid(!valid)
          if (valid && formatOnBlur && value.trim()) {
            const formatted = JSON.stringify(JSON.parse(value), null, indent)
            if (formatted !== value) setValue(formatted)
          }
        }}
      />
    )
  }
)

JsonInputComponent.displayName = 'BolioUIJsonInput'
export default JsonInputComponent
