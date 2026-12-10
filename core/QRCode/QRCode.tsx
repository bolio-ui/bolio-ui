import React, { useMemo } from 'react'
import useScale, { withScale } from '../use-scale'
import { encodeQR } from './qr-encode'
import type { QRLevel } from './qr-encode'

interface Props {
  // the text or the address to encode
  value: string
  // how much of the code can be covered or damaged and still be read: L 7%,
  // M 15%, Q 25%, H 30%
  level?: QRLevel
  // width and height in pixels
  size?: number
  // modules of empty border, scanners need at least 4 to read in all cases
  quietZone?: number
  color?: string
  background?: string
  // accessible name, the value by default
  label?: string
  className?: string
}

type NativeAttrs = Omit<React.SVGAttributes<SVGSVGElement>, keyof Props>
export type QRCodeProps = Props & NativeAttrs

const QRCodeComponent = React.forwardRef<SVGSVGElement, QRCodeProps>(
  (
    {
      value,
      level = 'M',
      size = 160,
      quietZone = 4,
      color,
      background,
      label,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const { SCALES } = useScale()
    const modules = useMemo(() => encodeQR(value, level), [value, level])
    const count = modules.length + quietZone * 2
    const path = modules
      .flatMap((row, y) =>
        row.map((dark, x) =>
          dark ? `M${x + quietZone} ${y + quietZone}h1v1h-1z` : ''
        )
      )
      .join('')

    return (
      <svg
        ref={ref}
        role="img"
        aria-label={label ?? value}
        viewBox={`0 0 ${count} ${count}`}
        width={size}
        height={size}
        shapeRendering="crispEdges"
        className={className}
        style={{
          display: 'block',
          margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
          ...style
        }}
        {...props}
      >
        {/* the code keeps its colors in a dark theme, scanners need contrast */}
        <rect width={count} height={count} fill={background ?? '#fff'} />
        <path d={path} fill={color ?? '#000'} />
      </svg>
    )
  }
)

QRCodeComponent.displayName = 'BolioUIQRCode'
const QRCode = withScale(QRCodeComponent)
export default QRCode
