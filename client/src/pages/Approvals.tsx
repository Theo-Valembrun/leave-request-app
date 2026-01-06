import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Calendar,
  ChevronRight,
  Filter,
  AlertCircle,
  History,
  Inbox,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { useAuthStore, usePreferencesStore, useTranslation } from '@/stores';
import { Button, Badge, Card, CardContent, CardHeader } from '@/components/ui';

// ============================================================================
// TYPES
// ============================================================================

type ApprovalTab = 'pending' | 'history';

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
  // For history
  decidedAt?: string;
  decisionComment?: string;
}

// ============================================================================
// MOCK DATA - Team requests for the manager
// ============================================================================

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
  {
    id: 'req-team-003',
    employeeId: 'usr-001',
    employeeName: 'Jean Pierre',
    department: 'Finance',
    type: 'ANNUAL',
    startDate: '2025-12-20',
    endDate: '2025-12-24',
    totalDays: 5,
    status: 'APPROVED',
    reason: 'Fêtes de fin d\'année',
    createdAt: '2025-12-10T10:00:00Z',
    decidedAt: '2025-12-11T14:30:00Z',
    decisionComment: 'Approuvé - bonnes fêtes!',
  },
  {
    id: 'req-team-004',
    employeeId: 'usr-005',
    employeeName: 'Anne Joseph',
    department: 'Comptabilité',
    type: 'ANNUAL',
    startDate: '2025-11-01',
    endDate: '2025-11-05',
    totalDays: 5,
    status: 'REJECTED_MANAGER',
    reason: 'Voyage personnel',
    createdAt: '2025-10-20T09:00:00Z',
    decidedAt: '2025-10-21T11:00:00Z',
    decisionComment: 'Clôture comptable en cours - période indisponible',
  },
];

// ============================================================================
// LEAVE TYPE BADGE
// ============================================================================

function LeaveTypeBadge({ type }: { type: string }) {
  const t = useTranslation();
  
  const colors: Record<string, string> = {
    ANNUAL: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    SICK: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    MATERNITY: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
    PATERNITY: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
    BEREAVEMENT: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400',
  };

  return (
    <span className={cn('inline-flex rounded-lg px-2.5 py-1 text-xs font-medium', colors[type] || colors.ANNUAL)}>
      {t.leaveTypes[type as keyof typeof t.leaveTypes] || type}
    </span>
  );
}

// ============================================================================
// FILTER TABS
// ============================================================================

function FilterTabs({ active, onChange, pendingCount }: { 
  active: ApprovalTab; 
  onChange: (tab: ApprovalTab) => void;
  pendingCount: number;
}) {
  const { language } = usePreferencesStore();

  return (
    <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
      <button
        onClick={() => onChange('pending')}
        className={cn(
          'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all',
          active === 'pending'
            ? 'bg-white text-primary shadow-sm dark:bg-slate-700 dark:text-white'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
        )}
      >
        <Inbox className="h-4 w-4" />
        {language === 'fr' ? 'À traiter' : 'To Review'}
        {pendingCount > 0 && (
          <Badge variant="primary" className="ml-1 h-5 min-w-[20px] px-1.5">
            {pendingCount}
          </Badge>
        )}
      </button>
      <button
        onClick={() => onChange('history')}
        className={cn(
          'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all',
          active === 'history'
            ? 'bg-white text-primary shadow-sm dark:bg-slate-700 dark:text-white'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
        )}
      >
        <History className="h-4 w-4" />
        {language === 'fr' ? 'Historique' : 'History'}
      </button>
    </div>
  );
}

// ============================================================================
// PENDING REQUEST CARD
// ============================================================================

function PendingRequestCard({ request, index }: { request: TeamRequest; index: number }) {
  const { language } = usePreferencesStore();
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="overflow-hidden border-l-4 border-l-amber-500 transition-shadow hover:shadow-md">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Left: Employee & Request Info */}
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <User className="h-6 w-6 text-slate-600 dark:text-slate-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {request.employeeName}
                  </h3>
                  <LeaveTypeBadge type={request.type} />
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {request.department}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <Calendar className="h-4 w-4" />
                    {formatDate(request.startDate, language)} → {formatDate(request.endDate, language)}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <Clock className="h-4 w-4" />
                    {request.totalDays} {language === 'fr' ? 'jour(s)' : 'day(s)'}
                  </div>
                </div>
                {request.reason && (
                  <p className="mt-2 text-sm italic text-slate-500 dark:text-slate-400">
                    "{request.reason}"
                  </p>
                )}
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex gap-2 lg:flex-shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/approvals/${request.id}`)}
                className="gap-1"
              >
                {language === 'fr' ? 'Voir détails' : 'View Details'}
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                className="gap-1 bg-emerald-600 hover:bg-emerald-700"
                onClick={() => navigate(`/approvals/${request.id}?action=approve`)}
              >
                <CheckCircle2 className="h-4 w-4" />
                {language === 'fr' ? 'Approuver' : 'Approve'}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="gap-1"
                onClick={() => navigate(`/approvals/${request.id}/reject`)}
              >
                <XCircle className="h-4 w-4" />
                {language === 'fr' ? 'Refuser' : 'Deny'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ============================================================================
// HISTORY REQUEST ROW
// ============================================================================

function HistoryRequestRow({ request, index }: { request: TeamRequest; index: number }) {
  const { language } = usePreferencesStore();
  const t = useTranslation();

  const isApproved = request.status === 'APPROVED';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link
        to={`/approvals/${request.id}`}
        className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-primary/30 hover:shadow-md dark:border-slate-700 dark:bg-slate-800"
      >
        <div className="flex items-center gap-4">
          {/* Status Icon */}
          <div className={cn(
            'flex h-10 w-10 items-center justify-center rounded-full',
            isApproved 
              ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30'
              : 'bg-red-100 text-red-600 dark:bg-red-900/30'
          )}>
            {isApproved ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
          </div>

          {/* Info */}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-900 dark:text-white">
                {request.employeeName}
              </span>
              <LeaveTypeBadge type={request.type} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {formatDate(request.startDate, language)} → {formatDate(request.endDate, language)}
              <span className="mx-2">•</span>
              {request.totalDays} {language === 'fr' ? 'jour(s)' : 'day(s)'}
            </p>
          </div>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <Badge variant={isApproved ? 'success' : 'destructive'}>
              {t.statusLabels[request.status as keyof typeof t.statusLabels]}
            </Badge>
            {request.decidedAt && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {formatDate(request.decidedAt, language)}
              </p>
            )}
          </div>
          <ChevronRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1" />
        </div>
      </Link>
    </motion.div>
  );
}

// ============================================================================
// EMPTY STATE
// ============================================================================

function EmptyState({ type }: { type: ApprovalTab }) {
  const { language } = usePreferencesStore();

  const messages = {
    pending: {
      fr: 'Aucune demande en attente de votre approbation',
      en: 'No requests awaiting your approval',
    },
    history: {
      fr: 'Aucune décision passée',
      en: 'No past decisions',
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 py-16 dark:border-slate-700"
    >
      <div className="mb-4 rounded-full bg-slate-100 p-4 dark:bg-slate-800">
        {type === 'pending' ? (
          <Inbox className="h-8 w-8 text-slate-400" />
        ) : (
          <History className="h-8 w-8 text-slate-400" />
        )}
      </div>
      <p className="text-slate-600 dark:text-slate-400">
        {messages[type][language]}
      </p>
    </motion.div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function Approvals() {
  const { language } = usePreferencesStore();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<ApprovalTab>('pending');

  // Filter requests based on tab
  const { pendingRequests, historyRequests } = useMemo(() => {
    const pending = mockTeamRequests.filter(r => r.status === 'PENDING_MANAGER');
    const history = mockTeamRequests.filter(r => 
      r.status === 'APPROVED' || r.status.includes('REJECTED')
    );
    return { pendingRequests: pending, historyRequests: history };
  }, []);

  const displayedRequests = activeTab === 'pending' ? pendingRequests : historyRequests;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {language === 'fr' ? 'Approbations' : 'Approvals'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {language === 'fr' 
              ? 'Gérez les demandes de congé de votre équipe'
              : 'Manage your team\'s leave requests'}
          </p>
        </div>

        <Link to="/team">
          <Button variant="outline" className="gap-2">
            <User className="h-4 w-4" />
            {language === 'fr' ? 'Voir mon équipe' : 'View My Team'}
          </Button>
        </Link>
      </div>

      {/* Alert for pending */}
      {pendingRequests.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30"
        >
          <AlertCircle className="h-5 w-5 text-amber-600" />
          <p className="text-sm text-amber-800 dark:text-amber-200">
            {language === 'fr' 
              ? `Vous avez ${pendingRequests.length} demande(s) en attente de votre décision`
              : `You have ${pendingRequests.length} request(s) awaiting your decision`}
          </p>
        </motion.div>
      )}

      {/* Filter Tabs */}
      <FilterTabs 
        active={activeTab} 
        onChange={setActiveTab}
        pendingCount={pendingRequests.length}
      />

      {/* Request List */}
      <div className="space-y-4">
        {displayedRequests.length === 0 ? (
          <EmptyState type={activeTab} />
        ) : activeTab === 'pending' ? (
          pendingRequests.map((request, index) => (
            <PendingRequestCard key={request.id} request={request} index={index} />
          ))
        ) : (
          historyRequests.map((request, index) => (
            <HistoryRequestRow key={request.id} request={request} index={index} />
          ))
        )}
      </div>
    </div>
  );
}

export default Approvals;
