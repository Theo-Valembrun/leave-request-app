import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Filter,
  ChevronRight,
  FileText,
  Plus,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { useAuthStore, useLeaveStore, usePreferencesStore, useTranslation } from '@/stores';
import { Button, Badge, Card, CardHeader, CardContent } from '@/components/ui';

// ============================================================================
// TYPES
// ============================================================================

type FilterTab = 'all' | 'pending' | 'history';

// ============================================================================
// STATUS BADGE COMPONENT
// ============================================================================

function StatusBadge({ status }: { status: string }) {
  const t = useTranslation();
  
  const config: Record<string, { variant: 'default' | 'primary' | 'success' | 'warning' | 'destructive'; icon: React.ReactNode }> = {
    DRAFT: { variant: 'default', icon: <FileText className="h-3 w-3" /> },
    PENDING_MANAGER: { variant: 'warning', icon: <Clock className="h-3 w-3" /> },
    PENDING_HR: { variant: 'warning', icon: <Clock className="h-3 w-3" /> },
    APPROVED: { variant: 'success', icon: <CheckCircle2 className="h-3 w-3" /> },
    REJECTED_MANAGER: { variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
    REJECTED_HR: { variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
    CANCELLED: { variant: 'default', icon: <AlertCircle className="h-3 w-3" /> },
  };

  const { variant, icon } = config[status] || { variant: 'default', icon: null };

  return (
    <Badge variant={variant} className="gap-1">
      {icon}
      {t.statusLabels[status as keyof typeof t.statusLabels] || status}
    </Badge>
  );
}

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

function FilterTabs({ active, onChange }: { active: FilterTab; onChange: (tab: FilterTab) => void }) {
  const { language } = usePreferencesStore();
  
  const tabs: { id: FilterTab; label: string; labelEn: string }[] = [
    { id: 'all', label: 'Tous', labelEn: 'All' },
    { id: 'pending', label: 'En attente', labelEn: 'Pending' },
    { id: 'history', label: 'Historique', labelEn: 'History' },
  ];

  return (
    <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'rounded-lg px-4 py-2 text-sm font-medium transition-all',
            active === tab.id
              ? 'bg-white text-primary shadow-sm dark:bg-slate-700 dark:text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          )}
        >
          {language === 'fr' ? tab.label : tab.labelEn}
        </button>
      ))}
    </div>
  );
}

// ============================================================================
// EMPTY STATE
// ============================================================================

function EmptyState({ filter }: { filter: FilterTab }) {
  const { language } = usePreferencesStore();
  const navigate = useNavigate();
  
  const messages = {
    all: {
      fr: "Vous n'avez pas encore fait de demande de congé",
      en: "You haven't made any leave requests yet",
    },
    pending: {
      fr: "Aucune demande en attente",
      en: "No pending requests",
    },
    history: {
      fr: "Aucun historique de congé",
      en: "No leave history",
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="mb-4 rounded-full bg-slate-100 p-4 dark:bg-slate-800">
        <Calendar className="h-8 w-8 text-slate-400" />
      </div>
      <p className="mb-4 text-slate-600 dark:text-slate-400">
        {messages[filter][language]}
      </p>
      {filter === 'all' && (
        <Button onClick={() => navigate('/requests/new')} className="gap-2">
          <Plus className="h-4 w-4" />
          {language === 'fr' ? 'Nouvelle demande' : 'New Request'}
        </Button>
      )}
    </motion.div>
  );
}

// ============================================================================
// LEAVE REQUEST ROW
// ============================================================================

function LeaveRequestRow({ 
  request, 
  index 
}: { 
  request: {
    id: string;
    type: string;
    startDate: string;
    endDate: string;
    totalDays: number;
    status: string;
    reason?: string;
    createdAt: string;
  };
  index: number;
}) {
  const { language } = usePreferencesStore();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link
        to={`/my-leaves/${request.id}`}
        className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-primary/30 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:hover:border-primary/30"
      >
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          {/* Date Submitted */}
          <div className="min-w-[100px]">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'fr' ? 'Soumis le' : 'Submitted'}
            </p>
            <p className="font-medium text-slate-900 dark:text-white">
              {formatDate(request.createdAt, language)}
            </p>
          </div>

          {/* Leave Type */}
          <div className="min-w-[140px]">
            <LeaveTypeBadge type={request.type} />
          </div>

          {/* Dates Requested */}
          <div className="flex-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'fr' ? 'Période' : 'Period'}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {formatDate(request.startDate, language)} → {formatDate(request.endDate, language)}
              <span className="ml-2 text-slate-500">
                ({request.totalDays} {language === 'fr' ? 'jours' : 'days'})
              </span>
            </p>
          </div>

          {/* Status */}
          <div className="min-w-[150px]">
            <StatusBadge status={request.status} />
          </div>
        </div>

        {/* Arrow */}
        <ChevronRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-primary" />
      </Link>
    </motion.div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function MyLeaves() {
  const { language } = usePreferencesStore();
  const { requests } = useLeaveStore();
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  // Filter requests based on active tab
  const filteredRequests = useMemo(() => {
    switch (activeFilter) {
      case 'pending':
        return requests.filter((r) => 
          r.status === 'DRAFT' || 
          r.status === 'PENDING_MANAGER' || 
          r.status === 'PENDING_HR'
        );
      case 'history':
        return requests.filter((r) => 
          r.status === 'APPROVED' || 
          r.status === 'REJECTED_MANAGER' || 
          r.status === 'REJECTED_HR' ||
          r.status === 'CANCELLED'
        );
      default:
        return requests;
    }
  }, [requests, activeFilter]);

  // Sort by date (newest first)
  const sortedRequests = useMemo(() => {
    return [...filteredRequests].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [filteredRequests]);

  // Stats
  const stats = useMemo(() => ({
    total: requests.length,
    pending: requests.filter((r) => r.status.includes('PENDING')).length,
    approved: requests.filter((r) => r.status === 'APPROVED').length,
    rejected: requests.filter((r) => r.status.includes('REJECTED')).length,
  }), [requests]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {language === 'fr' ? 'Mes Congés' : 'My Leaves'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {language === 'fr' 
              ? 'Historique complet de toutes vos demandes de congé'
              : 'Complete history of all your leave requests'}
          </p>
        </div>

        <Link to="/requests/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            {language === 'fr' ? 'Nouvelle demande' : 'New Request'}
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="border-l-4 border-l-primary">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {language === 'fr' ? 'Total' : 'Total'}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {language === 'fr' ? 'En attente' : 'Pending'}
            </p>
            <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {language === 'fr' ? 'Approuvé' : 'Approved'}
            </p>
            <p className="text-2xl font-bold text-emerald-600">{stats.approved}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {language === 'fr' ? 'Rejeté' : 'Rejected'}
            </p>
            <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-4">
        <FilterTabs active={activeFilter} onChange={setActiveFilter} />
        <div className="hidden text-sm text-slate-500 dark:text-slate-400 sm:block">
          {sortedRequests.length} {language === 'fr' ? 'résultat(s)' : 'result(s)'}
        </div>
      </div>

      {/* Request List */}
      <div className="space-y-3">
        {sortedRequests.length === 0 ? (
          <EmptyState filter={activeFilter} />
        ) : (
          sortedRequests.map((request, index) => (
            <LeaveRequestRow key={request.id} request={request} index={index} />
          ))
        )}
      </div>
    </div>
  );
}

export default MyLeaves;
