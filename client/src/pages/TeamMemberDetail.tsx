import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  User,
  Mail,
  Building2,
  Briefcase,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { usePreferencesStore, useTranslation } from '@/stores';
import { Button, Badge, Card, CardContent, CardHeader } from '@/components/ui';

// ============================================================================
// TYPES
// ============================================================================

interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  jobTitle: string;
  hireDate: string;
  isActive: boolean;
  leaveBalance: {
    annual: { entitled: number; used: number; pending: number };
    sick: { entitled: number; used: number; pending: number };
    maternity: { entitled: number; used: number; pending: number };
    paternity: { entitled: number; used: number; pending: number };
    bereavement: { entitled: number; used: number; pending: number };
  };
}

interface LeaveHistoryItem {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: string;
  reason?: string;
  createdAt: string;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const mockTeamMembers: Record<string, TeamMember> = {
  'usr-001': {
    id: 'usr-001',
    firstName: 'Jean',
    lastName: 'Pierre',
    email: 'jean.pierre@haiti.gov.ht',
    department: 'Finance',
    jobTitle: 'Analyste Financier',
    hireDate: '2018-03-15',
    isActive: true,
    leaveBalance: {
      annual: { entitled: 18, used: 3, pending: 5 },
      sick: { entitled: 15, used: 2, pending: 0 },
      maternity: { entitled: 84, used: 0, pending: 0 },
      paternity: { entitled: 5, used: 0, pending: 0 },
      bereavement: { entitled: 5, used: 0, pending: 0 },
    },
  },
  'usr-005': {
    id: 'usr-005',
    firstName: 'Anne',
    lastName: 'Joseph',
    email: 'anne.joseph@haiti.gov.ht',
    department: 'Comptabilité',
    jobTitle: 'Comptable Senior',
    hireDate: '2020-08-20',
    isActive: true,
    leaveBalance: {
      annual: { entitled: 15, used: 8, pending: 3 },
      sick: { entitled: 15, used: 0, pending: 0 },
      maternity: { entitled: 84, used: 0, pending: 0 },
      paternity: { entitled: 0, used: 0, pending: 0 },
      bereavement: { entitled: 5, used: 1, pending: 0 },
    },
  },
};

const mockLeaveHistory: Record<string, LeaveHistoryItem[]> = {
  'usr-001': [
    {
      id: 'req-001',
      type: 'ANNUAL',
      startDate: '2026-02-15',
      endDate: '2026-02-20',
      totalDays: 5,
      status: 'PENDING_MANAGER',
      reason: 'Vacances familiales',
      createdAt: '2026-01-05T09:30:00Z',
    },
    {
      id: 'req-002',
      type: 'ANNUAL',
      startDate: '2025-12-20',
      endDate: '2025-12-24',
      totalDays: 3,
      status: 'APPROVED',
      reason: 'Fêtes de fin d\'année',
      createdAt: '2025-12-10T10:00:00Z',
    },
    {
      id: 'req-003',
      type: 'SICK',
      startDate: '2025-11-05',
      endDate: '2025-11-06',
      totalDays: 2,
      status: 'APPROVED',
      createdAt: '2025-11-05T08:00:00Z',
    },
  ],
  'usr-005': [
    {
      id: 'req-004',
      type: 'SICK',
      startDate: '2026-01-10',
      endDate: '2026-01-12',
      totalDays: 3,
      status: 'PENDING_MANAGER',
      reason: 'Consultation médicale',
      createdAt: '2026-01-08T08:00:00Z',
    },
    {
      id: 'req-005',
      type: 'ANNUAL',
      startDate: '2025-08-01',
      endDate: '2025-08-08',
      totalDays: 8,
      status: 'APPROVED',
      reason: 'Vacances d\'été',
      createdAt: '2025-07-15T09:00:00Z',
    },
    {
      id: 'req-006',
      type: 'BEREAVEMENT',
      startDate: '2025-06-10',
      endDate: '2025-06-10',
      totalDays: 1,
      status: 'APPROVED',
      createdAt: '2025-06-10T07:00:00Z',
    },
  ],
};

// ============================================================================
// BALANCE CARD
// ============================================================================

function BalanceCard({ 
  type, 
  entitled, 
  used, 
  pending, 
  icon, 
  color 
}: { 
  type: string; 
  entitled: number; 
  used: number; 
  pending: number; 
  icon: string;
  color: string;
}) {
  const { language } = usePreferencesStore();
  const t = useTranslation();
  const remaining = entitled - used - pending;

  return (
    <Card className={cn('border-l-4', color)}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">{icon}</span>
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {t.leaveTypes[type as keyof typeof t.leaveTypes] || type}
            </span>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{remaining}</span>
            <span className="text-sm text-slate-500">/{entitled}</span>
          </div>
        </div>
        <div className="mt-3 flex gap-4 text-xs">
          <span className="text-slate-500">
            {language === 'fr' ? 'Utilisé' : 'Used'}: <span className="font-medium text-slate-700 dark:text-slate-300">{used}</span>
          </span>
          {pending > 0 && (
            <span className="text-amber-600">
              {language === 'fr' ? 'En attente' : 'Pending'}: <span className="font-medium">{pending}</span>
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// LEAVE HISTORY ROW
// ============================================================================

function LeaveHistoryRow({ item, index }: { item: LeaveHistoryItem; index: number }) {
  const { language } = usePreferencesStore();
  const t = useTranslation();

  const statusConfig: Record<string, { variant: 'default' | 'primary' | 'success' | 'warning' | 'destructive'; icon: React.ReactNode }> = {
    PENDING_MANAGER: { variant: 'warning', icon: <Clock className="h-3 w-3" /> },
    PENDING_HR: { variant: 'warning', icon: <Clock className="h-3 w-3" /> },
    APPROVED: { variant: 'success', icon: <CheckCircle2 className="h-3 w-3" /> },
    REJECTED_MANAGER: { variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
    REJECTED_HR: { variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
  };

  const status = statusConfig[item.status] || { variant: 'default', icon: null };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800"
    >
      <div className="flex items-center gap-3">
        <div className="text-center">
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            {new Date(item.startDate).getDate()}
          </p>
          <p className="text-xs text-slate-500">
            {new Date(item.startDate).toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US', { month: 'short' })}
          </p>
        </div>
        <div>
          <p className="font-medium text-slate-900 dark:text-white">
            {t.leaveTypes[item.type as keyof typeof t.leaveTypes]}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {item.totalDays} {language === 'fr' ? 'jour(s)' : 'day(s)'}
          </p>
        </div>
      </div>
      <Badge variant={status.variant} className="gap-1">
        {status.icon}
        {t.statusLabels[item.status as keyof typeof t.statusLabels]}
      </Badge>
    </motion.div>
  );
}

// ============================================================================
// INFO ROW
// ============================================================================

function InfoRow({ icon: Icon, label, value }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
        <Icon className="h-5 w-5 text-slate-600 dark:text-slate-400" />
      </div>
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
        <p className="font-medium text-slate-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function TeamMemberDetail() {
  const { memberId } = useParams<{ memberId: string }>();
  const { language } = usePreferencesStore();
  const t = useTranslation();

  const member = memberId ? mockTeamMembers[memberId] : null;
  const history = memberId ? (mockLeaveHistory[memberId] || []) : [];

  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <AlertTriangle className="mb-4 h-12 w-12 text-amber-500" />
        <h2 className="mb-2 text-xl font-semibold text-slate-900 dark:text-white">
          {language === 'fr' ? 'Membre introuvable' : 'Member not found'}
        </h2>
        <Link to="/team">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            {language === 'fr' ? 'Retour à l\'équipe' : 'Back to team'}
          </Button>
        </Link>
      </div>
    );
  }

  const balanceItems = [
    { type: 'ANNUAL', ...member.leaveBalance.annual, icon: '🏖️', color: 'border-l-blue-500' },
    { type: 'SICK', ...member.leaveBalance.sick, icon: '🏥', color: 'border-l-amber-500' },
    { type: 'MATERNITY', ...member.leaveBalance.maternity, icon: '👶', color: 'border-l-pink-500' },
    { type: 'PATERNITY', ...member.leaveBalance.paternity, icon: '👨‍👧', color: 'border-l-cyan-500' },
    { type: 'BEREAVEMENT', ...member.leaveBalance.bereavement, icon: '🕯️', color: 'border-l-slate-500' },
  ].filter(b => b.entitled > 0);

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link 
        to="/team" 
        className="inline-flex items-center gap-2 text-sm text-slate-600 transition-colors hover:text-primary dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        {language === 'fr' ? 'Retour à l\'équipe' : 'Back to team'}
      </Link>

      {/* Member Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              {/* Avatar */}
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60">
                <span className="text-2xl font-bold text-white">
                  {member.firstName[0]}{member.lastName[0]}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 space-y-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {member.firstName} {member.lastName}
                  </h1>
                  <p className="text-lg text-slate-600 dark:text-slate-400">{member.jobTitle}</p>
                </div>
                
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <InfoRow 
                    icon={Mail} 
                    label="Email" 
                    value={member.email} 
                  />
                  <InfoRow 
                    icon={Building2} 
                    label={language === 'fr' ? 'Département' : 'Department'} 
                    value={member.department} 
                  />
                  <InfoRow 
                    icon={Calendar} 
                    label={language === 'fr' ? 'Date d\'embauche' : 'Hire Date'} 
                    value={formatDate(member.hireDate, language)} 
                  />
                  <InfoRow 
                    icon={Briefcase} 
                    label={language === 'fr' ? 'Ancienneté' : 'Tenure'} 
                    value={`${Math.floor((Date.now() - new Date(member.hireDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} ${language === 'fr' ? 'ans' : 'years'}`} 
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Leave Balances */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
          {language === 'fr' ? 'Solde de congés' : 'Leave Balance'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {balanceItems.map((item) => (
            <BalanceCard key={item.type} {...item} />
          ))}
        </div>
      </motion.div>

      {/* Leave History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {language === 'fr' ? 'Historique des congés' : 'Leave History'}
            </h2>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <p className="py-8 text-center text-slate-500 dark:text-slate-400">
                {language === 'fr' ? 'Aucun historique' : 'No history'}
              </p>
            ) : (
              <div className="space-y-3">
                {history.map((item, index) => (
                  <LeaveHistoryRow key={item.id} item={item} index={index} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default TeamMemberDetail;
