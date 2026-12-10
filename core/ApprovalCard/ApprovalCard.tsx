import React, { useId } from 'react'
import useTheme from '../use-theme'
import useScale, { withScale } from '../use-scale'
import useClasses from '../use-classes'
import Button from '../Button'
import styles from './ApprovalCard.module.css'

export type ApprovalStatus = 'pending' | 'approved' | 'rejected'

interface Props {
  // what the agent wants to do
  title: React.ReactNode
  description?: React.ReactNode
  // after a choice the buttons give way to the result
  status?: ApprovalStatus
  onApprove?: () => void
  onReject?: () => void
  approveLabel?: string
  rejectLabel?: string
  approvedLabel?: string
  rejectedLabel?: string
  className?: string
}

type NativeAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, keyof Props>
export type ApprovalCardProps = Props & NativeAttrs

const ApprovalCardComponent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<ApprovalCardProps>
>(
  (
    {
      title,
      description,
      status = 'pending',
      onApprove,
      onReject,
      approveLabel = 'Approve',
      rejectLabel = 'Deny',
      approvedLabel = 'Approved',
      rejectedLabel = 'Denied',
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const id = useId()
    const palette = theme.palette

    return (
      <div
        ref={ref}
        role="group"
        aria-labelledby={`${id}-title`}
        className={useClasses(styles.card, className)}
        {...props}
        style={
          {
            '--approval-color': palette.foreground,
            '--approval-muted': palette.accents_5,
            '--approval-border': palette.border,
            '--approval-bg': palette.background,
            '--approval-accent': palette.warning,
            '--approval-done':
              status === 'approved' ? palette.successDark : palette.errorDark,
            '--approval-done-bg':
              status === 'approved' ? palette.successLight : palette.errorLight,
            '--approval-radius': theme.layout.radius,
            fontSize: SCALES.font(0.875),
            margin: `${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)}`,
            ...style
          } as React.CSSProperties
        }
      >
        <div id={`${id}-title`} className={styles.title}>
          {title}
        </div>
        {description && <div className={styles.description}>{description}</div>}
        {children && <div className={styles.details}>{children}</div>}
        {status === 'pending' ? (
          <div className={styles.actions}>
            <Button auto scale={0.7} onClick={onReject}>
              {rejectLabel}
            </Button>
            <Button auto scale={0.7} type="primary" onClick={onApprove}>
              {approveLabel}
            </Button>
          </div>
        ) : (
          <div className={styles.result} role="status">
            {status === 'approved' ? approvedLabel : rejectedLabel}
          </div>
        )}
      </div>
    )
  }
)

ApprovalCardComponent.displayName = 'BolioUIApprovalCard'
const ApprovalCard = withScale(ApprovalCardComponent)
export default ApprovalCard
