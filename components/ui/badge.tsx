import { cn } from '@/lib/utils'
import type { ContractStatus } from '@prisma/client'

export const STATUS_LABELS: Record<ContractStatus, string> = {
  DRAFT:       'Черновик',
  NEGOTIATION: 'На согласовании',
  SIGNED:      'Подписан',
  EXPIRED:     'Истёк',
}

const STATUS_STYLES: Record<ContractStatus, string> = {
  DRAFT:       'bg-gray-100 text-gray-600',
  NEGOTIATION: 'bg-amber-100 text-amber-700',
  SIGNED:      'bg-green-100 text-green-700',
  EXPIRED:     'bg-red-100 text-red-600',
}

export function StatusBadge({ status }: { status: ContractStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
        STATUS_STYLES[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'warning' | 'danger' | 'success' | 'muted'
  className?: string
}

const BADGE_STYLES = {
  default: 'bg-blue-100 text-blue-700',
  warning: 'bg-amber-100 text-amber-700',
  danger:  'bg-red-100 text-red-600',
  success: 'bg-green-100 text-green-700',
  muted:   'bg-gray-100 text-gray-600',
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        BADGE_STYLES[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
