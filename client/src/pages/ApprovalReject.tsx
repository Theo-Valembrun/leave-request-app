import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  ArrowLeft,
  XCircle,
  AlertTriangle,
  User,
  Calendar,
  Clock,
  MessageSquare,
  Send,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { usePreferencesStore, useAuthStore } from '@/stores';
import { Button, Card, CardContent, CardHeader, Input } from '@/components/ui';

// ============================================================================
// VALIDATION SCHEMA
// ============================================================================

const rejectSchema = z.object({
  reason: z.string()
    .min(10, { message: 'Le motif doit contenir au moins 10 caractères / Reason must be at least 10 characters' })
    .max(500, { message: 'Le motif ne peut pas dépasser 500 caractères / Reason cannot exceed 500 characters' }),
});

type RejectFormData = z.infer<typeof rejectSchema>;

// ============================================================================
// MOCK DATA
// ============================================================================

interface TeamRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  type: 'ANNUAL' | 'SICK' | 'MATERNITY' | 'PATERNITY' | 'BEREAVEMENT';
  startDate: string;
  endDate: string;
  totalDays: number;
  status: string;
  reason?: string;
  createdAt: string;
}

const mockTeamRequests: TeamRequest[] = [
  {
    id: 'req-team-001',
    employeeId: 'usr-001',
    employeeName: 'Jean Pierre',
    department: 'Finance',
    type: 'ANNUAL',
    startDate: '2026-02-15',
    endDate: '2026-02-20',
    totalDays: 5,
    status: 'PENDING_MANAGER',
    reason: 'Vacances familiales en province',
    createdAt: '2026-01-05T09:30:00Z',
  },
  {
    id: 'req-team-002',
    employeeId: 'usr-005',
    employeeName: 'Anne Joseph',
    department: 'Comptabilité',
    type: 'SICK',
    startDate: '2026-01-10',
    endDate: '2026-01-12',
    totalDays: 3,
    status: 'PENDING_MANAGER',
    reason: 'Consultation médicale et repos',
    createdAt: '2026-01-08T08:00:00Z',
  },
];

// ============================================================================
// LEAVE TYPE CONFIG
// ============================================================================

const leaveTypeConfig: Record<string, { label: { fr: string; en: string }; color: string; bgColor: string; icon: string }> = {
  ANNUAL: { label: { fr: 'Congé Annuel', en: 'Annual Leave' }, color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30', icon: '🏖️' },
  SICK: { label: { fr: 'Congé Maladie', en: 'Sick Leave' }, color: 'text-amber-600', bgColor: 'bg-amber-100 dark:bg-amber-900/30', icon: '🏥' },
  MATERNITY: { label: { fr: 'Congé Maternité', en: 'Maternity Leave' }, color: 'text-pink-600', bgColor: 'bg-pink-100 dark:bg-pink-900/30', icon: '👶' },
  PATERNITY: { label: { fr: 'Congé Paternité', en: 'Paternity Leave' }, color: 'text-cyan-600', bgColor: 'bg-cyan-100 dark:bg-cyan-900/30', icon: '👨‍👧' },
  BEREAVEMENT: { label: { fr: 'Congé de Deuil', en: 'Bereavement Leave' }, color: 'text-slate-600', bgColor: 'bg-slate-100 dark:bg-slate-800', icon: '🕯️' },
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function ApprovalReject() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language } = usePreferencesStore();
  const { user } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Find the request
  const request = mockTeamRequests.find((r) => r.id === id);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RejectFormData>({
    resolver: zodResolver(rejectSchema),
    defaultValues: {
      reason: '',
    },
  });

  const reasonValue = watch('reason');

  const onSubmit = async (data: RejectFormData) => {
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    toast.success(
      language === 'fr' ? 'Demande rejetée' : 'Request rejected',
      {
        description: language === 'fr' 
          ? `La demande de ${request?.employeeName} a été rejetée.`
          : `${request?.employeeName}'s request has been rejected.`,
      }
    );

    setIsSubmitting(false);
    navigate('/approvals');
  };

  if (!request) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <AlertTriangle className="mb-4 h-12 w-12 text-amber-500" />
        <h2 className="mb-2 text-xl font-semibold text-slate-900 dark:text-white">
          {language === 'fr' ? 'Demande introuvable' : 'Request not found'}
        </h2>
        <p className="mb-4 text-slate-600 dark:text-slate-400">
          {language === 'fr' 
            ? 'Cette demande n\'existe pas ou a déjà été traitée.'
            : 'This request does not exist or has already been processed.'}
        </p>
        <Button onClick={() => navigate('/approvals')} variant="outline" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          {language === 'fr' ? 'Retour aux approbations' : 'Back to approvals'}
        </Button>
      </div>
    );
  }

  const typeConfig = leaveTypeConfig[request.type] || leaveTypeConfig.ANNUAL;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Back Button */}
      <Link 
        to="/approvals" 
        className="inline-flex items-center gap-2 text-sm text-slate-600 transition-colors hover:text-primary dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        {language === 'fr' ? 'Retour aux approbations' : 'Back to approvals'}
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/30">
                <XCircle className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  {language === 'fr' ? 'Refuser la demande' : 'Reject Request'}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {language === 'fr' 
                    ? 'Veuillez fournir un motif de refus'
                    : 'Please provide a reason for rejection'}
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>
      </motion.div>

      {/* Request Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {language === 'fr' ? 'Résumé de la demande' : 'Request Summary'}
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Employee */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <User className="h-5 w-5 text-slate-600 dark:text-slate-400" />
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {language === 'fr' ? 'Employé' : 'Employee'}
                </p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {request.employeeName}
                </p>
              </div>
            </div>

            {/* Leave Type */}
            <div className="flex items-center gap-3">
              <div className={cn('flex h-10 w-10 items-center justify-center rounded-full text-xl', typeConfig.bgColor)}>
                {typeConfig.icon}
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {language === 'fr' ? 'Type de congé' : 'Leave Type'}
                </p>
                <p className={cn('font-medium', typeConfig.color)}>
                  {typeConfig.label[language]}
                </p>
              </div>
            </div>

            {/* Dates */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <Calendar className="h-5 w-5 text-slate-600 dark:text-slate-400" />
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {language === 'fr' ? 'Période demandée' : 'Requested Period'}
                </p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {formatDate(request.startDate, language)} → {formatDate(request.endDate, language)}
                </p>
              </div>
            </div>

            {/* Duration */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <Clock className="h-5 w-5 text-slate-600 dark:text-slate-400" />
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {language === 'fr' ? 'Durée' : 'Duration'}
                </p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {request.totalDays} {language === 'fr' ? 'jour(s)' : 'day(s)'}
                </p>
              </div>
            </div>

            {/* Reason */}
            {request.reason && (
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                  <MessageSquare className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {language === 'fr' ? 'Motif de l\'employé' : 'Employee\'s Reason'}
                  </p>
                  <p className="font-medium italic text-slate-700 dark:text-slate-300">
                    "{request.reason}"
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Rejection Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {language === 'fr' ? 'Motif du refus' : 'Rejection Reason'}
              <span className="ml-1 text-red-500">*</span>
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {language === 'fr' 
                ? 'Ce motif sera communiqué à l\'employé'
                : 'This reason will be communicated to the employee'}
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <textarea
                  {...register('reason')}
                  rows={5}
                  placeholder={language === 'fr' 
                    ? 'Expliquez pourquoi cette demande est refusée...'
                    : 'Explain why this request is being denied...'}
                  className={cn(
                    'w-full rounded-xl border bg-white px-4 py-3 text-sm transition-colors',
                    'placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20',
                    'dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500',
                    errors.reason 
                      ? 'border-red-500 focus:border-red-500' 
                      : 'border-slate-200 focus:border-primary dark:border-slate-700'
                  )}
                />
                {errors.reason && (
                  <p className="mt-2 text-sm text-red-500">{errors.reason.message}</p>
                )}
                <div className="mt-2 flex justify-between text-xs text-slate-500">
                  <span>{reasonValue.length}/500</span>
                  <span>
                    {language === 'fr' ? 'Minimum 10 caractères' : 'Minimum 10 characters'}
                  </span>
                </div>
              </div>

              {/* Warning */}
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
                <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
                <div className="text-sm">
                  <p className="font-medium text-amber-800 dark:text-amber-200">
                    {language === 'fr' ? 'Attention' : 'Warning'}
                  </p>
                  <p className="text-amber-700 dark:text-amber-300">
                    {language === 'fr' 
                      ? 'Cette action est irréversible. L\'employé sera notifié du refus avec votre motif.'
                      : 'This action is irreversible. The employee will be notified of the rejection with your reason.'}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => navigate('/approvals')}
                >
                  {language === 'fr' ? 'Annuler' : 'Cancel'}
                </Button>
                <Button 
                  type="submit" 
                  variant="destructive" 
                  className="flex-1 gap-2"
                  isLoading={isSubmitting}
                >
                  <Send className="h-4 w-4" />
                  {language === 'fr' ? 'Confirmer le refus' : 'Confirm Rejection'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default ApprovalReject;
