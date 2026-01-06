import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100',
        primary: 'bg-primary/10 text-primary',
        success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
        warning: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        destructive: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        outline: 'border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && (
        <span
          className={cn(
            'mr-1.5 h-1.5 w-1.5 rounded-full',
            variant === 'success' && 'bg-emerald-500',
            variant === 'warning' && 'bg-amber-500',
            variant === 'destructive' && 'bg-red-500',
            variant === 'info' && 'bg-blue-500',
            variant === 'primary' && 'bg-primary',
            (!variant || variant === 'default') && 'bg-slate-500'
          )}
        />
      )}
      {children}
    </div>
  );
}

// Status-specific badges for leave requests
type LeaveStatus = 'DRAFT' | 'PENDING_MANAGER' | 'PENDING_HR' | 'APPROVED' | 'REJECTED_MANAGER' | 'REJECTED_HR' | 'CANCELLED';

const statusConfig: Record<LeaveStatus, { variant: BadgeProps['variant']; labelFr: string; labelEn: string }> = {
  DRAFT: { variant: 'default', labelFr: 'Brouillon', labelEn: 'Draft' },
  PENDING_MANAGER: { variant: 'warning', labelFr: 'Attente Manager', labelEn: 'Pending Manager' },
  PENDING_HR: { variant: 'info', labelFr: 'Attente RH', labelEn: 'Pending HR' },
  APPROVED: { variant: 'success', labelFr: 'Approuvé', labelEn: 'Approved' },
  REJECTED_MANAGER: { variant: 'destructive', labelFr: 'Refusé (Manager)', labelEn: 'Rejected (Manager)' },
  REJECTED_HR: { variant: 'destructive', labelFr: 'Refusé (RH)', labelEn: 'Rejected (HR)' },
  CANCELLED: { variant: 'default', labelFr: 'Annulé', labelEn: 'Cancelled' },
};

interface StatusBadgeProps {
  status: LeaveStatus;
  lang?: 'fr' | 'en';
  showDot?: boolean;
}

function StatusBadge({ status, lang = 'fr', showDot = true }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <Badge variant={config.variant} dot={showDot}>
      {lang === 'fr' ? config.labelFr : config.labelEn}
    </Badge>
  );
}

export { Badge, badgeVariants, StatusBadge, type LeaveStatus };
