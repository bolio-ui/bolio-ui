import { isDarkPalette } from '../utils/variant-colors'
import type { RefObject } from 'react'
import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useId,
  useRef,
  useState
} from 'react'
import useTheme from '../use-theme'
import type { DraggingEvent } from '../utils/use-drag'
import useDrag from '../utils/use-drag'
import useRtl from '../utils/use-rtl'
import useCurrentState from '../utils/use-current-state'
import InputBlockLabel from '../Input/InputBlockLabel'
import SliderDot from './SliderDot'
import SliderMark from './SliderMark'
import { getColors } from './styles'
import type { NormalTypes } from '../utils/prop-types'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import type { AnyElement } from '../utils/types'
import styles from './Slider.module.css'

export type SliderTypes = NormalTypes
interface Props {
  hideValue?: boolean
  value?: number
  type?: SliderTypes
  initialValue?: number
  step?: number
  max?: number
  min?: number
  disabled?: boolean
  error?: boolean
  errorMessage?: string
  showMarkers?: boolean
  onChange?: (val: number) => void
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<AnyElement>, keyof Props>
export type SliderProps = Props & NativeAttrs

const getRefWidth = (
  elementRef: RefObject<HTMLElement | null> | null
): number => {
  if (!elementRef || !elementRef.current) return 0
  const rect = elementRef.current.getBoundingClientRect()
  return rect.width || rect.right - rect.left
}

const getValue = (
  max: number,
  min: number,
  step: number,
  offsetX: number,
  railWidth: number
): number => {
  if (offsetX < 0) return min
  if (offsetX > railWidth) return max
  const widthForEachStep = (railWidth / (max - min)) * step
  if (widthForEachStep <= 0) return min

  const slideDistance = Math.round(offsetX / widthForEachStep) * step + min
  return Number.isInteger(slideDistance)
    ? slideDistance
    : Number.parseFloat(slideDistance.toFixed(1))
}

const SliderComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<SliderProps>
>(
  (
    {
      hideValue = false,
      disabled = false,
      error = false,
      errorMessage,
      type = 'default' as SliderTypes,
      step = 1,
      max = 100,
      min = 0,
      initialValue = 0,
      value: customValue,
      onChange,
      className = '',
      showMarkers = false,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      'aria-describedby': ariaDescribedby,
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const errorId = `${useId()}-error`
    const describedBy =
      [ariaDescribedby, error && errorMessage ? errorId : undefined]
        .filter(Boolean)
        .join(' ') || undefined
    const [value, setValue] = useState<number>(initialValue)
    const [, setSliderWidth, sideWidthRef] = useCurrentState<number>(0)
    const [, setLastDargOffset, lastDargOffsetRef] = useCurrentState<number>(0)
    const [isClick, setIsClick] = useState<boolean>(false)

    const sliderRef = useRef<HTMLDivElement>(null)
    useImperativeHandle(ref, () => sliderRef.current as HTMLDivElement)
    const dotRef = useRef<HTMLDivElement>(null)
    const rtl = useRtl(sliderRef)

    const currentRatio = useMemo(
      () => ((value - min) / (max - min)) * 100,
      [value, max, min]
    )

    const setLastOffsetManually = (val: number) => {
      const width = getRefWidth(sliderRef)
      const shouldOffset = ((val - min) / (max - min)) * width
      setLastDargOffset(shouldOffset)
    }

    const updateValue = useCallback(
      (offset: number) => {
        const currentValue = getValue(
          max,
          min,
          step,
          offset,
          sideWidthRef.current
        )
        setValue(currentValue)
        if (onChange) onChange(currentValue)
      },
      [max, min, step, sideWidthRef, onChange]
    )

    const { bg } = useMemo(
      () => getColors(theme.palette, error ? 'error' : type),
      [theme.palette, type, error]
    )

    const dragHandler = (event: DraggingEvent) => {
      if (disabled) return
      const currentOffset = (event.currentX - event.startX) * (rtl ? -1 : 1)
      const offset = currentOffset + lastDargOffsetRef.current
      updateValue(offset)
    }

    const dragStartHandler = () => {
      setIsClick(false)
      setSliderWidth(getRefWidth(sliderRef))
    }

    const dragEndHandler = (event: DraggingEvent) => {
      justDragged.current = true
      setTimeout(() => {
        justDragged.current = false
      }, 0)
      if (disabled) return
      const offset = (event.currentX - event.startX) * (rtl ? -1 : 1)
      const currentOffset = offset + lastDargOffsetRef.current
      const boundOffset =
        currentOffset < 0 ? 0 : Math.min(currentOffset, sideWidthRef.current)
      setLastDargOffset(boundOffset)
    }

    const keyDownHandler = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return
      const nextByKey: Record<string, number> = {
        [rtl ? 'ArrowLeft' : 'ArrowRight']: value + step,
        ArrowUp: value + step,
        [rtl ? 'ArrowRight' : 'ArrowLeft']: value - step,
        ArrowDown: value - step,
        PageUp: value + step * 10,
        PageDown: value - step * 10,
        Home: min,
        End: max
      }
      if (!(event.key in nextByKey)) return
      event.preventDefault()
      const next = Math.min(max, Math.max(min, nextByKey[event.key]))
      if (next === value) return
      setValue(next)
      setLastOffsetManually(next)
      if (onChange) onChange(next)
    }

    // A drag that ends over the slider is also followed by a click, which must
    // not move the value to the pointer again.
    const justDragged = useRef(false)

    const clickHandler = (event: React.MouseEvent<HTMLDivElement>) => {
      if (disabled || justDragged.current) return
      if (!sliderRef || !sliderRef.current) return
      setIsClick(true)
      setSliderWidth(getRefWidth(sliderRef))
      const rect = sliderRef.current.getBoundingClientRect()
      const clickOffset = rtl
        ? rect.right - event.clientX
        : event.clientX - rect.x
      setLastDargOffset(clickOffset)
      updateValue(clickOffset)
    }

    useDrag(dotRef, dragHandler, dragStartHandler, dragEndHandler)

    useEffect(() => {
      if (customValue === undefined) return
      if (customValue === value) return
      setValue(customValue)
    }, [customValue, value])

    // the drag offset starts from the initial value, only on mount
    useEffect(() => {
      if (initialValue) setLastOffsetManually(initialValue)
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // The part up to the thumb is filled with the type color, the rest is a
    // muted rail that stays visible on a card or on the page.
    const fill = disabled ? theme.palette.accents_3 : bg
    const rail = isDarkPalette(theme.palette)
      ? theme.palette.accents_4
      : theme.palette.accents_2
    const sliderStyle = {
      background: `linear-gradient(to ${rtl ? 'left' : 'right'}, ${fill} ${currentRatio}%, ${disabled ? theme.palette.accents_2 : rail} ${currentRatio}%)`,
      cursor: disabled ? 'not-allowed' : 'pointer',
      '--slider-font-size': SCALES.font(1),
      width: SCALES.width(1, '100%'),
      height: SCALES.height(0.375),
      padding: `${SCALES.pt(0)} ${SCALES.pr(0)} ${SCALES.pb(0)} ${SCALES.pl(0)}`,
      margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
      ...style
    } as React.CSSProperties

    return (
      <>
        <div
          className={useClasses(styles.slider, className)}
          onClick={clickHandler}
          ref={sliderRef}
          {...props}
          style={sliderStyle}
        >
          <SliderDot
            disabled={disabled}
            ref={dotRef}
            isClick={isClick}
            left={rtl ? 100 - currentRatio : currentRatio}
            style={{ backgroundColor: fill }}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-invalid={error || undefined}
            aria-describedby={describedBy}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            aria-disabled={disabled || undefined}
            onKeyDown={keyDownHandler}
          >
            {hideValue || value}
          </SliderDot>
          {showMarkers && (
            <SliderMark max={max} min={min} step={step} rtl={rtl} />
          )}
        </div>
        {error && (
          <InputBlockLabel error={error} id={errorId}>
            {errorMessage}
          </InputBlockLabel>
        )}
      </>
    )
  }
)

SliderComponent.displayName = 'BolioUISlider'
const Slider = withScale(SliderComponent)
export default Slider
