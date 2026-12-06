import type { ReactNode } from 'react'
import React from 'react'
import useTheme from '../use-theme'
import styles from './InputLabel.module.css'

export interface InputLabel {
  isRight?: boolean
  children?: ReactNode
}

function InputLabel({ children, isRight }: InputLabel) {
  const theme = useTheme()

  const dark = theme.type === 'dark'

  const labelStyle: React.CSSProperties = {
    padding: `0 ${theme.layout.gapHalf}`,
    color: dark ? theme.palette.accents_7 : theme.palette.accents_4,
    backgroundColor: dark ? theme.palette.accents_3 : theme.palette.accents_1,
    borderStartStartRadius: isRight ? 0 : theme.layout.radius,
    borderEndStartRadius: isRight ? 0 : theme.layout.radius,
    borderStartEndRadius: isRight ? theme.layout.radius : 0,
    borderEndEndRadius: isRight ? theme.layout.radius : 0,
    borderTop: `1px solid ${theme.palette.border}`,
    borderBottom: `1px solid ${theme.palette.border}`,
    borderInlineStart: isRight ? 'none' : `1px solid ${theme.palette.border}`,
    borderInlineEnd: isRight ? `1px solid ${theme.palette.border}` : 'none'
  }

  return (
    <span className={styles.span} style={labelStyle}>
      {children}
    </span>
  )
}

const MemoInputLabel = React.memo(InputLabel)

export default MemoInputLabel
