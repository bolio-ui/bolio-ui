import React from 'react'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useUncontrolled from '../use-uncontrolled'
import Button from '../Button'
import Textarea from '../Textarea'
import styles from './PromptInput.module.css'

interface Props {
  value?: string
  initialValue?: string
  onChange?: (value: string) => void
  // called with the text when the user sends it. The field is cleared after.
  onSubmit?: (value: string) => void
  // an answer is coming: the send button becomes a stop button
  streaming?: boolean
  onStop?: () => void
  placeholder?: string
  disabled?: boolean
  // accessible name of the field
  label?: string
  submitLabel?: string
  stopLabel?: string
  className?: string
}

type NativeAttrs = Omit<
  React.FormHTMLAttributes<HTMLFormElement>,
  keyof Props | 'onSubmit'
>
export type PromptInputProps = Props & NativeAttrs

const PromptInputComponent = React.forwardRef<
  HTMLFormElement,
  PromptInputProps
>(
  (
    {
      value: customValue,
      initialValue,
      onChange,
      onSubmit,
      streaming = false,
      onStop,
      placeholder = 'Ask something',
      disabled = false,
      label = 'Message',
      submitLabel = 'Send',
      stopLabel = 'Stop',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const { SCALES } = useScale()
    const [value, setValue] = useUncontrolled<string>({
      value: customValue,
      defaultValue: initialValue,
      finalValue: '',
      onChange
    })

    const submit = () => {
      const text = value.trim()
      if (!text || streaming || disabled) return
      onSubmit?.(text)
      setValue('')
    }

    return (
      <form
        {...props}
        ref={ref}
        className={useClasses(styles.prompt, className)}
        style={{
          width: SCALES.width(1, '100%'),
          margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
          ...style
        }}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div className={styles.field}>
          <Textarea
            width="100%"
            aria-label={label}
            placeholder={placeholder}
            disabled={disabled}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              // Enter sends, Shift+Enter breaks the line, and Enter that picks
              // a word in an input method (IME) is not a send
              if (
                event.key === 'Enter' &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault()
                submit()
              }
            }}
          />
        </div>
        {streaming ? (
          <Button auto onClick={onStop}>
            {stopLabel}
          </Button>
        ) : (
          <Button
            auto
            type="primary"
            htmlType="submit"
            disabled={disabled || !value.trim()}
          >
            {submitLabel}
          </Button>
        )}
      </form>
    )
  }
)

PromptInputComponent.displayName = 'BolioUIPromptInput'
const PromptInput = withScale(PromptInputComponent)
export default PromptInput
