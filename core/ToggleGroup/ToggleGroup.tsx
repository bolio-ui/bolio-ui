import React, { useMemo } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import useUncontrolled from '../use-uncontrolled'
import { ToggleGroupContext } from './ToggleGroupContext'
import styles from './ToggleGroup.module.css'

interface Props {
  // more than one item can be on at the same time
  multiple?: boolean
  // the value of the item that is on, or the list of them with `multiple`
  value?: string | string[]
  initialValue?: string | string[]
  onChange?: (value: string | string[]) => void
  disabled?: boolean
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type ToggleGroupProps = Props & NativeAttrs

const toList = (value: string | string[] | undefined) =>
  value === undefined || value === '' ? [] : ([] as string[]).concat(value)

const ToggleGroupComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<ToggleGroupProps>
>(
  (
    {
      multiple = false,
      value: customValue,
      initialValue,
      onChange,
      disabled = false,
      className = '',
      children,
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const [value, setValue] = useUncontrolled<string | string[]>({
      value: customValue,
      defaultValue: initialValue,
      finalValue: multiple ? [] : '',
      onChange
    })

    const config = useMemo(() => {
      const list = toList(value)
      return {
        disabled,
        pressed: (item: string) => list.includes(item),
        // with one choice, pressing the item that is on turns it off
        toggle: (item: string) => {
          if (multiple)
            setValue(
              list.includes(item)
                ? list.filter((entry) => entry !== item)
                : [...list, item]
            )
          else setValue(list.includes(item) ? '' : item)
        }
      }
    }, [value, multiple, disabled, setValue])

    const groupStyle = {
      '--toggle-border': theme.palette.border,
      '--toggle-color': theme.palette.accents_5,
      '--toggle-hover': theme.palette.accents_1,
      '--toggle-on-bg': theme.palette.accents_2,
      '--toggle-on-color': theme.palette.foreground,
      '--toggle-focus': theme.palette.primary,
      '--toggle-radius': theme.layout.radius,
      height: SCALES.height(2.25),
      fontSize: SCALES.font(0.875),
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    return (
      <ToggleGroupContext.Provider value={config}>
        <div
          ref={ref}
          role="group"
          aria-disabled={disabled || undefined}
          className={useClasses(styles.group, className)}
          {...props}
          style={groupStyle}
        >
          {children}
        </div>
      </ToggleGroupContext.Provider>
    )
  }
)

ToggleGroupComponent.displayName = 'BolioUIToggleGroup'
const ToggleGroup = withScale(ToggleGroupComponent)
export default ToggleGroup
