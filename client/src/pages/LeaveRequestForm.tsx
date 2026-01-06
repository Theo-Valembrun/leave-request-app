import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Calendar,
  AlertTriangle,
  CheckCircle,
  Info,
  ArrowLeft,
  Send,
  Save,
  Calculator,
} from 'lucide-react';
import { cn, calculateBusinessDays, formatDate } from '@/lib/utils';
import { useLeaveStore, usePreferencesStore, useTranslation } from '@/stores';
import { Button, Input, Select, Card, CardHeader, CardTitle, CardContent, Badge } from '@/components/ui';

// ============================================================================
// CONSTANTS - HAITIAN LABOR CODE
// ============================================================================

const HAITIAN_LABOR_CODE = {
  MAX_ANNUAL_LEAVE_DAYS: 15, // Article 148-165
  NON_CUMULATIVE: true,
  MIN_ADVANCE_NOTICE_DAYS: 14,
} as const;

// ============================================================================
// ZOD SCHEMA WITH HAITIAN LABOR CODE VALIDATION
// ============================================================================

const createLeaveRequestSchema = (t: ReturnType<typeof useTranslation>, balance: number) =>
  z.object({
    leaveType: z.enum(['ANNUAL', 'SICK', 'MATERNITY', 'PATERNITY', 'BEREAVEMENT'], {
      required_error: t.required,
    }),
    startDate: z.string().min(1, t.required),
    endDate: z.string().min(1, t.required),
    reason: z.string().optional(),
  }).refine(
    (data) => {
      if (!data.startDate || !data.endDate) return true;
      return new Date(data.endDate) >= new Date(data.startDate);
    },
    { message: 'invalidDateRange', path: ['endDate'] }
  ).refine(
    (data) => {
      if (data.leaveType !== 'ANNUAL' || !data.startDate || !data.endDate) return true;
      const days = calculateBusinessDays(new Date(data.startDate), new Date(data.endDate));
      return days <= HAITIAN_LABOR_CODE.MAX_ANNUAL_LEAVE_DAYS;
    },
    { message: 'maxDaysExceeded', path: ['endDate'] }
  ).refine(
    (data) => {
      if (data.leaveType !== 'ANNUAL' || !data.startDate || !data.endDate) return true;
      const days = calculateBusinessDays(new Date(data.startDate), new Date(data.endDate));
      return days <= balance;
    },
    { message: 'insufficientBalance', path: ['endDate'] }
  );

type LeaveRequestFormData = z.infer<ReturnType<typeof createLeaveRequestSchema>>;

// ============================================================================
// LEAVE TYPE OPTIONS
// ============================================================================

const getLeaveTypeOptions = (t: ReturnType<typeof useTranslation>) => [
  { value: 'ANNUAL', label: t.leaveTypes.ANNUAL },
  { value: 'SICK', label: t.leaveTypes.SICK },
  { value: 'MATERNITY', label: t.leaveTypes.MATERNITY },
  { value: 'PATERNITY', label: t.leaveTypes.PATERNITY },
  { value: 'BEREAVEMENT', label: t.leaveTypes.BEREAVEMENT },
];

// ============================================================================
// SUMMARY BOX COMPONENT
// ============================================================================

function RequestSummary({
  leaveType,
  startDate,
  endDate,
  balance,
  lang,
}: {
  leaveType: string;
  startDate: string;
  endDate: string;
  balance: { entitled: number; used: number; pending: number };
  lang: 'fr' | 'en';
}) {
  const t = useTranslation();
  
  const requestedDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    return calculateBusinessDays(new Date(startDate), new Date(endDate));
  }, [startDate, endDate]);

  const availableDays = balance.entitled - balance.used - balance.pending;
  const remainingAfter = availableDays - requestedDays;
  const isOverLimit = leaveType === 'ANNUAL' && requestedDays > HAITIAN_LABOR_CODE.MAX_ANNUAL_LEAVE_DAYS;
  const isInsufficientBalance = requestedDays > availableDays;

  if (!startDate || !endDate) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      <Card className={cn(
        'border-2',
        isOverLimit || isInsufficientBalance
          ? 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30'
          : 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30'
      )}>
        <CardContent className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <Calculator className="h-5 w-5 text-slate-600 dark:text-slate-400" />
            <h4 className="font-semibold text-slate-900 dark:text-white">
              {lang === 'fr' ? 'Récapitulatif' : 'Summary'}
            </h4>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            {/* Requested */}
            <div className="rounded-lg bg-white/60 p-3 dark:bg-slate-900/60">
              <p className="text-2xl font-bold text-primary">{requestedDays}</p>
              <p className="text-xs text-slate-500">
                {lang === 'fr' ? 'Demandés' : 'Requested'}
              </p>
            </div>

            {/* Available */}
            <div className="rounded-lg bg-white/60 p-3 dark:bg-slate-900/60">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{availableDays}</p>
              <p className="text-xs text-slate-500">{t.available}</p>
            </div>

            {/* Remaining */}
            <div className="rounded-lg bg-white/60 p-3 dark:bg-slate-900/60">
              <p className={cn(
                'text-2xl font-bold',
                remainingAfter < 0 ? 'text-red-600' : 'text-emerald-600'
              )}>
                {remainingAfter}
              </p>
              <p className="text-xs text-slate-500">
                {lang === 'fr' ? 'Restant' : 'Remaining'}
              </p>
            </div>
          </div>

          {/* Warnings */}
          <AnimatePresence>
            {isOverLimit && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 flex items-start gap-2 rounded-lg bg-red-100 p-3 dark:bg-red-900/50"
              >
                <AlertTriangle className="h-5 w-5 flex-shrink-0 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-red-800 dark:text-red-200">
                    {t.maxDaysExceeded}
                  </p>
                  <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                    {lang === 'fr'
                      ? `Maximum autorisé: ${HAITIAN_LABOR_CODE.MAX_ANNUAL_LEAVE_DAYS} jours (Articles 148-165)`
                      : `Maximum allowed: ${HAITIAN_LABOR_CODE.MAX_ANNUAL_LEAVE_DAYS} days (Articles 148-165)`}
                  </p>
                </div>
              </motion.div>
            )}

            {isInsufficientBalance && !isOverLimit && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 flex items-start gap-2 rounded-lg bg-amber-100 p-3 dark:bg-amber-900/50"
              >
                <AlertTriangle className="h-5 w-5 flex-shrink-0 text-amber-600" />
                <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                  {t.insufficientBalance}
                </p>
              </motion.div>
            )}

            {!isOverLimit && !isInsufficientBalance && requestedDays > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-100 p-3 dark:bg-emerald-900/50"
              >
                <CheckCircle className="h-5 w-5 text-emerald-600" />
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                  {lang === 'fr' ? 'Demande valide' : 'Valid request'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ============================================================================
// MAIN FORM COMPONENT
// ============================================================================

export function LeaveRequestForm() {
  const navigate = useNavigate();
  const t = useTranslation();
  const { language } = usePreferencesStore();
  const { balances, createRequest, isLoading } = useLeaveStore();
  
  const [selectedBalance, setSelectedBalance] = useState(balances[0]);
  
  const schema = useMemo(
    () => createLeaveRequestSchema(t, selectedBalance.entitled - selectedBalance.used - selectedBalance.pending),
    [t, selectedBalance]
  );

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LeaveRequestFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      leaveType: 'ANNUAL',
      startDate: '',
      endDate: '',
      reason: '',
    },
  });

  const watchedLeaveType = watch('leaveType');
  const watchedStartDate = watch('startDate');
  const watchedEndDate = watch('endDate');

  // Update balance when leave type changes
  useEffect(() => {
    const balance = balances.find((b) => b.type === watchedLeaveType);
    if (balance) setSelectedBalance(balance);
  }, [watchedLeaveType, balances]);

  // Get error message with translation
  const getErrorMessage = (error: { message?: string }) => {
    if (!error?.message) return undefined;
    const key = error.message as keyof typeof t;
    return t[key] || error.message;
  };

  const onSubmit = async (data: LeaveRequestFormData) => {
    try {
      const days = calculateBusinessDays(new Date(data.startDate), new Date(data.endDate));
      
      await createRequest({
        type: data.leaveType,
        startDate: data.startDate,
        endDate: data.endDate,
        totalDays: days,
        reason: data.reason,
      });

      toast.success(
        language === 'fr' ? 'Demande soumise avec succès!' : 'Request submitted successfully!',
        {
          description: language === 'fr'
            ? 'Votre responsable sera notifié.'
            : 'Your manager will be notified.',
        }
      );

      navigate('/leaves');
    } catch (error) {
      toast.error(
        language === 'fr' ? 'Erreur lors de la soumission' : 'Error submitting request'
      );
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          className="mb-4 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          {language === 'fr' ? 'Retour' : 'Back'}
        </Button>
        
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t.newRequest}
        </h1>
        <p className="mt-1 text-slate-500">
          {language === 'fr'
            ? 'Remplissez le formulaire ci-dessous pour soumettre votre demande de congé.'
            : 'Fill out the form below to submit your leave request.'}
        </p>
      </div>

      {/* Labor Code Notice */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
          <Info className="h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400" />
          <div>
            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
              {language === 'fr' ? 'Information importante' : 'Important Information'}
            </p>
            <p className="mt-1 text-sm text-blue-700 dark:text-blue-300">
              {language === 'fr'
                ? `Congé annuel: Maximum ${HAITIAN_LABOR_CODE.MAX_ANNUAL_LEAVE_DAYS} jours consécutifs. Non cumulable.`
                : `Annual leave: Maximum ${HAITIAN_LABOR_CODE.MAX_ANNUAL_LEAVE_DAYS} consecutive days. Non-cumulative.`}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Form */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Leave Type */}
            <Controller
              name="leaveType"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label={t.leaveType}
                  options={getLeaveTypeOptions(t)}
                  error={getErrorMessage(errors.leaveType as { message?: string })}
                  required
                />
              )}
            />

            {/* Current Balance Display */}
            <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800/50">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {language === 'fr' ? 'Solde actuel' : 'Current balance'}:
                </span>
                <div className="flex items-center gap-4">
                  <Badge variant="success">
                    {selectedBalance.entitled - selectedBalance.used - selectedBalance.pending} {t.available}
                  </Badge>
                  <Badge variant="default">
                    {selectedBalance.used} {t.used}
                  </Badge>
                  {selectedBalance.pending > 0 && (
                    <Badge variant="warning">
                      {selectedBalance.pending} {t.pending}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Date Range */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                type="date"
                label={t.startDate}
                {...register('startDate')}
                error={getErrorMessage(errors.startDate as { message?: string })}
                min={new Date().toISOString().split('T')[0]}
                required
              />
              <Input
                type="date"
                label={t.endDate}
                {...register('endDate')}
                error={getErrorMessage(errors.endDate as { message?: string })}
                min={watchedStartDate || new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            {/* Summary Box */}
            <AnimatePresence>
              {watchedStartDate && watchedEndDate && (
                <RequestSummary
                  leaveType={watchedLeaveType}
                  startDate={watchedStartDate}
                  endDate={watchedEndDate}
                  balance={selectedBalance}
                  lang={language}
                />
              )}
            </AnimatePresence>

            {/* Reason */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                {t.reason}
              </label>
              <textarea
                {...register('reason')}
                className={cn(
                  'flex min-h-[100px] w-full rounded-lg border bg-white px-4 py-3 text-sm shadow-sm transition-all',
                  'placeholder:text-slate-400',
                  'focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30',
                  'border-slate-200 dark:border-slate-700 dark:bg-slate-900'
                )}
                placeholder={
                  language === 'fr'
                    ? 'Décrivez le motif de votre demande (optionnel)...'
                    : 'Describe the reason for your request (optional)...'
                }
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
                disabled={isSubmitting}
              >
                {t.cancel}
              </Button>
              <Button
                type="submit"
                isLoading={isSubmitting || isLoading}
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                {t.submit}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default LeaveRequestForm;
