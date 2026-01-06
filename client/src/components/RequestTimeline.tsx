import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Send,
  UserCheck,
  BadgeCheck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { usePreferencesStore, useTranslation } from '@/stores';

// ============================================================================
// TYPES
// ============================================================================

type RequestStatus =
  | 'DRAFT'
  | 'PENDING_MANAGER'
  | 'PENDING_HR'
  | 'APPROVED'
  | 'REJECTED_MANAGER'
  | 'REJECTED_HR'
  | 'CANCELLED';

interface ApprovalStep {
  role: 'EMPLOYEE' | 'MANAGER' | 'HR';
  name: string;
  date?: string;
  comment?: string;
}

interface TimelineProps {
  status: RequestStatus;
  submittedAt: string;
  submittedBy: string;
  managerApproval?: ApprovalStep;
  hrApproval?: ApprovalStep;
  rejectionReason?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  className?: string;
}

// ============================================================================
// STEP STATUS HELPERS
// ============================================================================

type StepStatus = 'completed' | 'active' | 'pending' | 'rejected';

function getStepStatuses(status: RequestStatus): {
  submitted: StepStatus;
  manager: StepStatus;
  hr: StepStatus;
} {
  switch (status) {
    case 'DRAFT':
      return { submitted: 'pending', manager: 'pending', hr: 'pending' };
    case 'PENDING_MANAGER':
      return { submitted: 'completed', manager: 'active', hr: 'pending' };
    case 'PENDING_HR':
      return { submitted: 'completed', manager: 'completed', hr: 'active' };
    case 'APPROVED':
      return { submitted: 'completed', manager: 'completed', hr: 'completed' };
    case 'REJECTED_MANAGER':
      return { submitted: 'completed', manager: 'rejected', hr: 'pending' };
    case 'REJECTED_HR':
      return { submitted: 'completed', manager: 'completed', hr: 'rejected' };
    case 'CANCELLED':
      return { submitted: 'rejected', manager: 'pending', hr: 'pending' };
    default:
      return { submitted: 'pending', manager: 'pending', hr: 'pending' };
  }
}

// ============================================================================
// TIMELINE STEP COMPONENT
// ============================================================================

interface TimelineStepProps {
  status: StepStatus;
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  date?: string;
  isLast?: boolean;
  rejectionReason?: string;
  lang: 'fr' | 'en';
}

function TimelineStep({
  status,
  icon,
  label,
  sublabel,
  date,
  isLast,
  rejectionReason,
  lang,
}: TimelineStepProps) {
  const statusStyles = {
    completed: {
      circle: 'bg-emerald-500 text-white border-emerald-500',
      line: 'bg-emerald-500',
      label: 'text-emerald-700 dark:text-emerald-400',
    },
    active: {
      // Haiti Blue for active step
      circle: 'bg-[#00209F] text-white border-[#00209F] ring-4 ring-[#00209F]/20',
      line: 'bg-slate-200 dark:bg-slate-700',
      label: 'text-[#00209F] dark:text-blue-400 font-semibold',
    },
    pending: {
      circle: 'bg-white dark:bg-slate-800 text-slate-400 border-slate-300 dark:border-slate-600',
      line: 'bg-slate-200 dark:bg-slate-700',
      label: 'text-slate-400',
    },
    rejected: {
      circle: 'bg-red-500 text-white border-red-500',
      line: 'bg-red-500',
      label: 'text-red-600 dark:text-red-400',
    },
  };

  const styles = statusStyles[status];

  return (
    <div className="flex items-start">
      {/* Circle and Line Container */}
      <div className="flex flex-col items-center">
        {/* Circle */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={cn(
            'relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all duration-300',
            styles.circle
          )}
        >
          {status === 'active' && (
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 rounded-full bg-[#00209F]/20"
            />
          )}
          {icon}
        </motion.div>

        {/* Connecting Line */}
        {!isLast && (
          <div
            className={cn(
              'h-16 w-1 rounded-full transition-colors duration-300',
              styles.line
            )}
          />
        )}
      </div>

      {/* Content */}
      <div className="ml-4 flex-1 pb-8">
        <p className={cn('font-medium', styles.label)}>{label}</p>
        {sublabel && (
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {sublabel}
          </p>
        )}
        {date && (
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            {formatDate(new Date(date), lang)}
          </p>
        )}

        {/* Rejection Alert Box */}
        {status === 'rejected' && rejectionReason && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950/30"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500" />
              <div>
                <p className="text-sm font-medium text-red-800 dark:text-red-300">
                  {lang === 'fr' ? 'Motif du rejet' : 'Rejection Reason'}
                </p>
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {rejectionReason}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN TIMELINE COMPONENT
// ============================================================================

export function RequestTimeline({
  status,
  submittedAt,
  submittedBy,
  managerApproval,
  hrApproval,
  rejectionReason,
  rejectedBy,
  rejectedAt,
  className,
}: TimelineProps) {
  const { language } = usePreferencesStore();
  
  const stepStatuses = useMemo(() => getStepStatuses(status), [status]);

  const labels = {
    fr: {
      submitted: 'Demande Soumise',
      submittedBy: 'Soumis par',
      managerApproval: 'Approbation Manager',
      pendingManager: 'En attente de validation',
      hrValidation: 'Validation RH',
      pendingHR: 'En attente de validation finale',
      approved: 'Approuvé',
      rejected: 'Rejeté',
      approvedBy: 'Approuvé par',
      rejectedBy: 'Rejeté par',
    },
    en: {
      submitted: 'Request Submitted',
      submittedBy: 'Submitted by',
      managerApproval: 'Manager Approval',
      pendingManager: 'Pending validation',
      hrValidation: 'HR Validation',
      pendingHR: 'Pending final validation',
      approved: 'Approved',
      rejected: 'Rejected',
      approvedBy: 'Approved by',
      rejectedBy: 'Rejected by',
    },
  };

  const t = labels[language];

  // Build sublabels based on status
  const getManagerSublabel = () => {
    if (stepStatuses.manager === 'completed' && managerApproval?.name) {
      return `${t.approvedBy} ${managerApproval.name}`;
    }
    if (stepStatuses.manager === 'rejected' && rejectedBy) {
      return `${t.rejectedBy} ${rejectedBy}`;
    }
    if (stepStatuses.manager === 'active') {
      return t.pendingManager;
    }
    return undefined;
  };

  const getHRSublabel = () => {
    if (stepStatuses.hr === 'completed' && hrApproval?.name) {
      return `${t.approvedBy} ${hrApproval.name}`;
    }
    if (stepStatuses.hr === 'rejected' && rejectedBy) {
      return `${t.rejectedBy} ${rejectedBy}`;
    }
    if (stepStatuses.hr === 'active') {
      return t.pendingHR;
    }
    return undefined;
  };

  return (
    <div className={cn('py-4', className)}>
      {/* Step 1: Submitted */}
      <TimelineStep
        status={stepStatuses.submitted}
        icon={<Send className="h-5 w-5" />}
        label={t.submitted}
        sublabel={`${t.submittedBy} ${submittedBy}`}
        date={submittedAt}
        lang={language}
      />

      {/* Step 2: Manager Approval */}
      <TimelineStep
        status={stepStatuses.manager}
        icon={
          stepStatuses.manager === 'rejected' ? (
            <XCircle className="h-5 w-5" />
          ) : stepStatuses.manager === 'completed' ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : stepStatuses.manager === 'active' ? (
            <Clock className="h-5 w-5" />
          ) : (
            <UserCheck className="h-5 w-5" />
          )
        }
        label={t.managerApproval}
        sublabel={getManagerSublabel()}
        date={
          stepStatuses.manager === 'rejected'
            ? rejectedAt
            : managerApproval?.date
        }
        rejectionReason={
          stepStatuses.manager === 'rejected' ? rejectionReason : undefined
        }
        lang={language}
      />

      {/* Step 3: HR Validation */}
      <TimelineStep
        status={stepStatuses.hr}
        icon={
          stepStatuses.hr === 'rejected' ? (
            <XCircle className="h-5 w-5" />
          ) : stepStatuses.hr === 'completed' ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : stepStatuses.hr === 'active' ? (
            <Clock className="h-5 w-5" />
          ) : (
            <BadgeCheck className="h-5 w-5" />
          )
        }
        label={t.hrValidation}
        sublabel={getHRSublabel()}
        date={stepStatuses.hr === 'rejected' ? rejectedAt : hrApproval?.date}
        rejectionReason={
          stepStatuses.hr === 'rejected' ? rejectionReason : undefined
        }
        isLast
        lang={language}
      />
    </div>
  );
}

// ============================================================================
// COMPACT TIMELINE (for tables/lists)
// ============================================================================

interface CompactTimelineProps {
  status: RequestStatus;
  className?: string;
}

export function CompactTimeline({ status, className }: CompactTimelineProps) {
  const { language } = usePreferencesStore();
  const stepStatuses = useMemo(() => getStepStatuses(status), [status]);

  const getStepStyle = (stepStatus: StepStatus) => {
    switch (stepStatus) {
      case 'completed':
        return 'bg-emerald-500';
      case 'active':
        return 'bg-[#00209F] ring-2 ring-[#00209F]/30';
      case 'rejected':
        return 'bg-red-500';
      default:
        return 'bg-slate-200 dark:bg-slate-700';
    }
  };

  const getLineStyle = (stepStatus: StepStatus, nextStatus: StepStatus) => {
    if (stepStatus === 'completed' || stepStatus === 'rejected') {
      return stepStatus === 'rejected' ? 'bg-red-500' : 'bg-emerald-500';
    }
    return 'bg-slate-200 dark:bg-slate-700';
  };

  const labels = {
    fr: ['Soumis', 'Manager', 'RH'],
    en: ['Submitted', 'Manager', 'HR'],
  };

  const steps = [
    stepStatuses.submitted,
    stepStatuses.manager,
    stepStatuses.hr,
  ];

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {steps.map((stepStatus, index) => (
        <div key={index} className="flex items-center">
          {/* Circle */}
          <div
            className={cn(
              'h-3 w-3 rounded-full transition-all',
              getStepStyle(stepStatus)
            )}
            title={labels[language][index]}
          />
          {/* Line */}
          {index < steps.length - 1 && (
            <div
              className={cn(
                'h-0.5 w-4',
                getLineStyle(stepStatus, steps[index + 1])
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default RequestTimeline;
