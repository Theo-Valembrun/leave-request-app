import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  ChevronRight,
  Calendar,
  Briefcase,
  Mail,
  Clock,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { usePreferencesStore, useAuthStore } from '@/stores';
import { Card, CardContent, CardHeader, Badge } from '@/components/ui';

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
  avatarUrl?: string;
  hireDate: string;
  isActive: boolean;
  leaveBalance: {
    annual: { entitled: number; used: number; pending: number };
    sick: { entitled: number; used: number; pending: number };
  };
  pendingRequests: number;
  onLeaveUntil?: string;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const mockTeamMembers: TeamMember[] = [
  {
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
    },
    pendingRequests: 1,
  },
  {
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
    },
    pendingRequests: 1,
  },
  {
    id: 'usr-007',
    firstName: 'Marc',
    lastName: 'Antoine',
    email: 'marc.antoine@haiti.gov.ht',
    department: 'Finance',
    jobTitle: 'Assistant Financier',
    hireDate: '2022-01-10',
    isActive: true,
    leaveBalance: {
      annual: { entitled: 12, used: 12, pending: 0 },
      sick: { entitled: 15, used: 5, pending: 0 },
    },
    pendingRequests: 0,
    onLeaveUntil: '2026-01-10',
  },
  {
    id: 'usr-008',
    firstName: 'Sophie',
    lastName: 'Beaumont',
    email: 'sophie.beaumont@haiti.gov.ht',
    department: 'Finance',
    jobTitle: 'Contrôleur de Gestion',
    hireDate: '2019-06-01',
    isActive: true,
    leaveBalance: {
      annual: { entitled: 18, used: 0, pending: 0 },
      sick: { entitled: 15, used: 1, pending: 0 },
    },
    pendingRequests: 0,
  },
];

// ============================================================================
// BALANCE BAR
// ============================================================================

function BalanceBar({ 
  label, 
  used, 
  pending, 
  total, 
  color 
}: { 
  label: string; 
  used: number; 
  pending: number; 
  total: number; 
  color: string;
}) {
  const usedPercent = (used / total) * 100;
  const pendingPercent = (pending / total) * 100;
  const remaining = total - used - pending;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400">{label}</span>
        <span className="font-medium text-slate-700 dark:text-slate-300">
          {remaining}/{total}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
        <div className="flex h-full">
          <div 
            className={cn('transition-all', color)}
            style={{ width: `${usedPercent}%` }}
          />
          <div 
            className="bg-amber-400 dark:bg-amber-500"
            style={{ width: `${pendingPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// TEAM MEMBER CARD
// ============================================================================

function TeamMemberCard({ member, index }: { member: TeamMember; index: number }) {
  const { language } = usePreferencesStore();

  const annualRemaining = member.leaveBalance.annual.entitled - member.leaveBalance.annual.used - member.leaveBalance.annual.pending;
  const isLowBalance = annualRemaining <= 3;
  const isOnLeave = member.onLeaveUntil && new Date(member.onLeaveUntil) > new Date();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link
        to={`/team/member/${member.id}`}
        className="group block"
      >
        <Card className="overflow-hidden transition-all hover:border-primary/30 hover:shadow-md">
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60">
                  <span className="text-lg font-semibold text-white">
                    {member.firstName[0]}{member.lastName[0]}
                  </span>
                </div>
                {isOnLeave && (
                  <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-white bg-amber-500 dark:border-slate-800" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {member.firstName} {member.lastName}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {member.jobTitle}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 flex-shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </div>

                {/* Status badges */}
                <div className="mt-2 flex flex-wrap gap-2">
                  {isOnLeave && (
                    <Badge variant="warning" className="gap-1">
                      <Clock className="h-3 w-3" />
                      {language === 'fr' ? 'En congé' : 'On Leave'}
                    </Badge>
                  )}
                  {member.pendingRequests > 0 && (
                    <Badge variant="primary" className="gap-1">
                      {member.pendingRequests} {language === 'fr' ? 'en attente' : 'pending'}
                    </Badge>
                  )}
                  {isLowBalance && !isOnLeave && (
                    <Badge variant="destructive" className="gap-1">
                      <TrendingDown className="h-3 w-3" />
                      {language === 'fr' ? 'Solde bas' : 'Low Balance'}
                    </Badge>
                  )}
                </div>

                {/* Leave Balance */}
                <div className="mt-3 space-y-2">
                  <BalanceBar
                    label={language === 'fr' ? 'Congé Annuel' : 'Annual Leave'}
                    used={member.leaveBalance.annual.used}
                    pending={member.leaveBalance.annual.pending}
                    total={member.leaveBalance.annual.entitled}
                    color="bg-blue-500"
                  />
                  <BalanceBar
                    label={language === 'fr' ? 'Congé Maladie' : 'Sick Leave'}
                    used={member.leaveBalance.sick.used}
                    pending={member.leaveBalance.sick.pending}
                    total={member.leaveBalance.sick.entitled}
                    color="bg-amber-500"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}

// ============================================================================
// TEAM STATS
// ============================================================================

function TeamStats({ members }: { members: TeamMember[] }) {
  const { language } = usePreferencesStore();

  const stats = useMemo(() => {
    const onLeave = members.filter(m => m.onLeaveUntil && new Date(m.onLeaveUntil) > new Date()).length;
    const pendingTotal = members.reduce((sum, m) => sum + m.pendingRequests, 0);
    const zeroLeave = members.filter(m => m.leaveBalance.annual.used === 0).length;
    
    return { total: members.length, onLeave, pendingTotal, zeroLeave };
  }, [members]);

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <Card>
        <CardContent className="p-4 text-center">
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'fr' ? 'Membres' : 'Members'}
          </p>
        </CardContent>
      </Card>
      <Card className={stats.onLeave > 0 ? 'border-amber-200 dark:border-amber-800' : ''}>
        <CardContent className="p-4 text-center">
          <p className={cn('text-2xl font-bold', stats.onLeave > 0 ? 'text-amber-600' : 'text-slate-900 dark:text-white')}>
            {stats.onLeave}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'fr' ? 'En congé' : 'On Leave'}
          </p>
        </CardContent>
      </Card>
      <Card className={stats.pendingTotal > 0 ? 'border-primary/50' : ''}>
        <CardContent className="p-4 text-center">
          <p className={cn('text-2xl font-bold', stats.pendingTotal > 0 ? 'text-primary' : 'text-slate-900 dark:text-white')}>
            {stats.pendingTotal}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'fr' ? 'Demandes' : 'Requests'}
          </p>
        </CardContent>
      </Card>
      <Card className={stats.zeroLeave > 0 ? 'border-red-200 dark:border-red-800' : ''}>
        <CardContent className="p-4 text-center">
          <p className={cn('text-2xl font-bold', stats.zeroLeave > 0 ? 'text-red-600' : 'text-slate-900 dark:text-white')}>
            {stats.zeroLeave}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'fr' ? '0 congé pris' : '0 Leave Taken'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function TeamView() {
  const { language } = usePreferencesStore();
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {language === 'fr' ? 'Mon Équipe' : 'My Team'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {language === 'fr' 
            ? 'Consultez les congés et soldes de vos subordonnés'
            : 'View leave balances and requests for your team members'}
        </p>
      </div>

      {/* Team Stats */}
      <TeamStats members={mockTeamMembers} />

      {/* Team Grid */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
          {language === 'fr' ? 'Membres de l\'équipe' : 'Team Members'}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {mockTeamMembers.map((member, index) => (
            <TeamMemberCard key={member.id} member={member} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default TeamView;
