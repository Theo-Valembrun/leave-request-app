import { useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  MessageSquare,
  Building2,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { useLeaveStore, usePreferencesStore, useTranslation, useAuthStore } from '@/stores';
import { Button, Badge, Card, CardHeader, CardContent } from '@/components/ui';
import { RequestTimeline } from '@/components/RequestTimeline';

// ============================================================================
// LEAVE TYPE CONFIG
// ============================================================================

const leaveTypeConfig: Record<string, { color: string; bgColor: string; icon: string }> = {
  ANNUAL: { color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30', icon: '🏖️' },
  SICK: { color: 'text-amber-600', bgColor: 'bg-amber-100 dark:bg-amber-900/30', icon: '🏥' },
  MATERNITY: { color: 'text-pink-600', bgColor: 'bg-pink-100 dark:bg-pink-900/30', icon: '👶' },
  PATERNITY: { color: 'text-cyan-600', bgColor: 'bg-cyan-100 dark:bg-cyan-900/30', icon: '👨‍👧' },
  BEREAVEMENT: { color: 'text-slate-600', bgColor: 'bg-slate-100 dark:bg-slate-800', icon: '🕯️' },
};

// ============================================================================
// STATUS CONFIG
// ============================================================================

const statusConfig: Record<string, { variant: 'default' | 'primary' | 'success' | 'warning' | 'destructive'; icon: React.ReactNode; message: { fr: string; en: string } }> = {
  DRAFT: {
    variant: 'default',
    icon: <FileText className="h-5 w-5" />,
    message: { fr: 'Brouillon non soumis', en: 'Draft not submitted' },
  },
  PENDING_MANAGER: {
    variant: 'warning',
    icon: <Clock className="h-5 w-5" />,
    message: { fr: 'En attente d\'approbation du manager', en: 'Awaiting manager approval' },
  },
  PENDING_HR: {
    variant: 'warning',
    icon: <Clock className="h-5 w-5" />,
    message: { fr: 'En attente de validation RH', en: 'Awaiting HR validation' },
  },
  APPROVED: {
    variant: 'success',
    icon: <CheckCircle2 className="h-5 w-5" />,
    message: { fr: 'Demande approuvée', en: 'Request approved' },
  },
  REJECTED_MANAGER: {
    variant: 'destructive',
    icon: <XCircle className="h-5 w-5" />,
    message: { fr: 'Rejetée par le manager', en: 'Rejected by manager' },
  },
  REJECTED_HR: {
    variant: 'destructive',
    icon: <XCircle className="h-5 w-5" />,
    message: { fr: 'Rejetée par les RH', en: 'Rejected by HR' },
  },
  CANCELLED: {
    variant: 'default',
    icon: <AlertTriangle className="h-5 w-5" />,
    message: { fr: 'Demande annulée', en: 'Request cancelled' },
  },
};

// ============================================================================
// INFO ROW COMPONENT
// ============================================================================

function InfoRow({ icon: Icon, label, value, className }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
        <Icon className="h-5 w-5 text-slate-600 dark:text-slate-400" />
      </div>
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <div className="font-medium text-slate-900 dark:text-white">{value}</div>
      </div>
    </div>
  );
}

// ============================================================================
// MOCK DATA FOR EXTENDED REQUEST
// ============================================================================

interface ExtendedLeaveRequest {
  id: string;
  type: 'ANNUAL' | 'SICK' | 'MATERNITY' | 'PATERNITY' | 'BEREAVEMENT';
  startDate: string;
  endDate: string;
  totalDays: number;
  status: string;
  reason?: string;
  createdAt: string;
  // Extended fields
  employeeId: string;
  employeeName: string;
  department: string;
  managerName?: string;
  managerApprovedAt?: string;
  managerComment?: string;
  hrApprovedAt?: string;
  hrComment?: string;
  rejectionReason?: string;
  rejectedBy?: string;
  rejectedAt?: string;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function LeaveRequestDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language } = usePreferencesStore();
  const t = useTranslation();
  const { requests } = useLeaveStore();
  const { user } = useAuthStore();

  // Find the request
  const baseRequest = requests.find((r) => r.id === id);

  // Extend with mock data
  const request: ExtendedLeaveRequest | null = baseRequest ? {
    ...baseRequest,
    employeeId: user?.id || 'usr-001',
    employeeName: user ? `${user.firstName} ${user.lastName}` : 'Jean Pierre',
    department: user?.department || 'Finance',
    managerName: user?.managerName || 'Marie Duval',
    // Mock approval data based on status
    ...(baseRequest.status === 'APPROVED' && {
      managerApprovedAt: '2026-01-29T14:30:00Z',
      managerComment: 'Approuvé - pas de conflit avec les projets en cours',
      hrApprovedAt: '2026-01-30T09:15:00Z',
      hrComment: 'Validé par les RH',
    }),
    ...(baseRequest.status.includes('REJECTED') && {
      rejectionReason: 'Période de forte activité - veuillez proposer d\'autres dates',
      rejectedBy: baseRequest.status === 'REJECTED_MANAGER' ? 'Marie Duval (Manager)' : 'Paul Baptiste (RH)',
      rejectedAt: '2026-01-29T16:00:00Z',
    }),
  } : null;

  if (!request) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <AlertTriangle className="mb-4 h-12 w-12 text-amber-500" />
        <h2 className="mb-2 text-xl font-semibold text-slate-900 dark:text-white">
          {language === 'fr' ? 'Demande introuvable' : 'Request not found'}
        </h2>
        <p className="mb-4 text-slate-600 dark:text-slate-400">
          {language === 'fr' 
            ? 'Cette demande de congé n\'existe pas ou a été supprimée.'
            : 'This leave request does not exist or has been deleted.'}
        </p>
        <Button onClick={() => navigate('/my-leaves')} variant="outline" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          {language === 'fr' ? 'Retour à mes congés' : 'Back to my leaves'}
        </Button>
      </div>
    );
  }

  const typeConfig = leaveTypeConfig[request.type] || leaveTypeConfig.ANNUAL;
  const status = statusConfig[request.status] || statusConfig.PENDING_MANAGER;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link 
        to="/my-leaves" 
        className="inline-flex items-center gap-2 text-sm text-slate-600 transition-colors hover:text-primary dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        {language === 'fr' ? 'Retour à mes congés' : 'Back to my leaves'}
      </Link>

      {/* Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              {/* Left: Type & Status */}
              <div className="flex items-start gap-4">
                <div className={cn('flex h-16 w-16 items-center justify-center rounded-2xl text-3xl', typeConfig.bgColor)}>
                  {typeConfig.icon}
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    {t.leaveTypes[request.type as keyof typeof t.leaveTypes]}
                  </h1>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {language === 'fr' ? 'Demande' : 'Request'} #{request.id}
                  </p>
                  <div className="mt-3">
                    <Badge variant={status.variant} className="gap-1.5 text-sm">
                      {status.icon}
                      {t.statusLabels[request.status as keyof typeof t.statusLabels]}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Right: Actions */}
              <div className="flex gap-2">
                {(request.status === 'DRAFT' || request.status === 'PENDING_MANAGER') && (
                  <>
                    <Button variant="outline" className="gap-2">
                      {language === 'fr' ? 'Modifier' : 'Edit'}
                    </Button>
                    <Button variant="destructive" className="gap-2">
                      {language === 'fr' ? 'Annuler' : 'Cancel'}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Status Message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className={cn(
          'flex items-center gap-3 rounded-xl border p-4',
          request.status.includes('REJECTED')
            ? 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30'
            : request.status === 'APPROVED'
            ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30'
            : 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30'
        )}
      >
        <div className={cn(
          'flex h-10 w-10 items-center justify-center rounded-full',
          request.status.includes('REJECTED')
            ? 'bg-red-100 text-red-600 dark:bg-red-900/50'
            : request.status === 'APPROVED'
            ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50'
            : 'bg-amber-100 text-amber-600 dark:bg-amber-900/50'
        )}>
          {status.icon}
        </div>
        <div>
          <p className="font-medium text-slate-900 dark:text-white">
            {status.message[language]}
          </p>
          {request.rejectionReason && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {language === 'fr' ? 'Motif: ' : 'Reason: '}{request.rejectionReason}
            </p>
          )}
        </div>
      </motion.div>

      {/* Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {language === 'fr' ? 'Progression de la demande' : 'Request Progress'}
            </h2>
          </CardHeader>
          <CardContent>
            <RequestTimeline 
              status={request.status as any}
              rejectionReason={request.rejectionReason}
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Details Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid gap-6 lg:grid-cols-2"
      >
        {/* Leave Details */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {language === 'fr' ? 'Détails du congé' : 'Leave Details'}
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <InfoRow
              icon={Calendar}
              label={language === 'fr' ? 'Date de début' : 'Start Date'}
              value={formatDate(request.startDate, language)}
            />
            <InfoRow
              icon={Calendar}
              label={language === 'fr' ? 'Date de fin' : 'End Date'}
              value={formatDate(request.endDate, language)}
            />
            <InfoRow
              icon={Clock}
              label={language === 'fr' ? 'Durée totale' : 'Total Duration'}
              value={`${request.totalDays} ${language === 'fr' ? 'jour(s)' : 'day(s)'}`}
            />
            {request.reason && (
              <InfoRow
                icon={MessageSquare}
                label={language === 'fr' ? 'Motif' : 'Reason'}
                value={request.reason}
              />
            )}
          </CardContent>
        </Card>

        {/* Employee Info */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {language === 'fr' ? 'Informations employé' : 'Employee Information'}
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <InfoRow
              icon={User}
              label={language === 'fr' ? 'Demandeur' : 'Requester'}
              value={request.employeeName}
            />
            <InfoRow
              icon={Building2}
              label={language === 'fr' ? 'Département' : 'Department'}
              value={request.department}
            />
            {request.managerName && (
              <InfoRow
                icon={User}
                label={language === 'fr' ? 'Manager' : 'Manager'}
                value={request.managerName}
              />
            )}
            <InfoRow
              icon={FileText}
              label={language === 'fr' ? 'Date de soumission' : 'Submission Date'}
              value={formatDate(request.createdAt, language)}
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Approval History */}
      {(request.managerApprovedAt || request.hrApprovedAt || request.rejectedAt) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {language === 'fr' ? 'Historique des décisions' : 'Decision History'}
              </h2>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {request.managerApprovedAt && (
                  <div className="flex items-start gap-3 rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950/30">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
                    <div>
                      <p className="font-medium text-emerald-800 dark:text-emerald-300">
                        {language === 'fr' ? 'Approuvé par Manager' : 'Manager Approved'}
                      </p>
                      <p className="text-sm text-emerald-700 dark:text-emerald-400">
                        {request.managerName} • {formatDate(request.managerApprovedAt, language)}
                      </p>
                      {request.managerComment && (
                        <p className="mt-1 text-sm text-emerald-600 dark:text-emerald-500">
                          "{request.managerComment}"
                        </p>
                      )}
                    </div>
                  </div>
                )}
                {request.hrApprovedAt && (
                  <div className="flex items-start gap-3 rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950/30">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
                    <div>
                      <p className="font-medium text-emerald-800 dark:text-emerald-300">
                        {language === 'fr' ? 'Validé par RH' : 'HR Validated'}
                      </p>
                      <p className="text-sm text-emerald-700 dark:text-emerald-400">
                        {formatDate(request.hrApprovedAt, language)}
                      </p>
                      {request.hrComment && (
                        <p className="mt-1 text-sm text-emerald-600 dark:text-emerald-500">
                          "{request.hrComment}"
                        </p>
                      )}
                    </div>
                  </div>
                )}
                {request.rejectedAt && (
                  <div className="flex items-start gap-3 rounded-lg bg-red-50 p-3 dark:bg-red-950/30">
                    <XCircle className="mt-0.5 h-5 w-5 text-red-600" />
                    <div>
                      <p className="font-medium text-red-800 dark:text-red-300">
                        {language === 'fr' ? 'Rejeté' : 'Rejected'}
                      </p>
                      <p className="text-sm text-red-700 dark:text-red-400">
                        {request.rejectedBy} • {formatDate(request.rejectedAt, language)}
                      </p>
                      {request.rejectionReason && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-500">
                          "{request.rejectionReason}"
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

export default LeaveRequestDetail;
