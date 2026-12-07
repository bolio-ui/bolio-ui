import React, { useId } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import styles from './Field.module.css'

interface Props {
  label?: React.ReactNode
  description?: React.ReactNode
  error?: React.ReactNode
  required?: boolean
  // the control, which gets id, error and the aria props. Input, Textarea and
  // NativeSelect take them
  children: React.ReactElement<Record<string, unknown>>
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type FieldProps = Props & NativeAttrs

const FieldComponent = React.forwardRef<HTMLDivElement, FieldProps>(
  (
    {
      label,
      description,
      error,
      required = false,
      children,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const generated = useId()
    const id = (children.props.id as string | undefined) || generated
    const descriptionId = `${id}-field-description`
    const errorId = `${id}-field-error`
    const describedBy =
      [
        children.props['aria-describedby'] as string | undefined,
        description ? descriptionId : undefined,
        error ? errorId : undefined
      ]
        .filter(Boolean)
        .join(' ') || undefined

    const fieldStyle = {
      '--field-color': theme.palette.foreground,
      '--field-muted': theme.palette.accents_5,
      '--field-error': theme.palette.error,
      fontSize: SCALES.font(0.875),
      width: SCALES.width(1, 'auto'),
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    return (
      <div
        ref={ref}
        className={useClasses(styles.field, className)}
        {...props}
        style={fieldStyle}
      >
        {label && (
          <label htmlFor={id} className={styles.label}>
            {label}
            {required && (
              <span aria-hidden="true" className={styles.required}>
                {' *'}
              </span>
            )}
          </label>
        )}
        {description && (
          <div id={descriptionId} className={styles.description}>
            {description}
          </div>
        )}
        {React.cloneElement(children, {
          id,
          'aria-describedby': describedBy,
          ...(error ? { error: true } : {}),
          ...(required ? { 'aria-required': true } : {})
        })}
        {error && (
          <div id={errorId} className={styles.error}>
            {error}
          </div>
        )}
      </div>
    )
  }
)

FieldComponent.displayName = 'BolioUIField'
const Field = withScale(FieldComponent)
export default Field
