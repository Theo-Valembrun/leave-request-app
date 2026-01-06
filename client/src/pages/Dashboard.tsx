import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  PlusCircle,
  TrendingUp,
  Users,
  FileText,
  ArrowRight,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, StatusBadge } from '@/components/ui';
import { useAuthStore, useLeaveStore, usePreferencesStore, useTranslation } from '@/stores';

// ============================================================================
// ANIMATION VARIANTS
// ============================================================================

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

// ============================================================================
// STAT CARD COMPONENT
// ============================================================================

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  iconBgColor: string;
  trend?: { value: number; isPositive: boolean };
}

function StatCard({ title, value, subtitle, icon, iconBgColor, trend }: StatCardProps) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="relative overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {title}
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {value}
              </p>
              {subtitle && (
                <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
              )}
              {trend && (
                <div className="mt-2 flex items-center gap-1">
                  <TrendingUp
                    className={cn(
                      'h-4 w-4',
                      trend.isPositive ? 'text-emerald-500' : 'text-red-500 rotate-180'
                    )}
                  />
                  <span
                    className={cn(
                      'text-sm font-medium',
                      trend.isPositive ? 'text-emerald-500' : 'text-red-500'
                    )}
                  >
                    {trend.value}%
                  </span>
                </div>
              )}
            </div>
            <div
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-xl',
                iconBgColor
              )}
            >
              {icon}
            </div>
          </div>
        </CardContent>
        {/* Decorative gradient */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary/50 to-primary" />
      </Card>
    </motion.div>
  );
}

// ============================================================================
// RECENT ACTIVITY TABLE
// ============================================================================

function RecentActivity() {
  const t = useTranslation();
  const { language } = usePreferencesStore();
  const { requests } = useLeaveStore();

  const recentRequests = useMemo(
    () => requests.slice(0, 5),
    [requests]
  );

  if (recentRequests.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {language === 'fr' ? 'Activité récente' : 'Recent Activity'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-slate-100 p-4 dark:bg-slate-800">
              <CalendarDays className="h-8 w-8 text-slate-400" />
            </div>
            <p className="mt-4 text-slate-500">
              {language === 'fr'
                ? 'Aucune demande de congé pour le moment'
                : 'No leave requests yet'}
            </p>
            <Link to="/requests/new">
              <Button className="mt-4 gap-2">
                <PlusCircle className="h-4 w-4" />
                {t.newRequest}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          {language === 'fr' ? 'Activité récente' : 'Recent Activity'}
        </CardTitle>
        <Link to="/leaves">
          <Button variant="ghost" size="sm" className="gap-1">
            {language === 'fr' ? 'Voir tout' : 'View all'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t.leaveType}
                </th>
                <th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {language === 'fr' ? 'Période' : 'Period'}
                </th>
                <th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {language === 'fr' ? 'Jours' : 'Days'}
                </th>
                <th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t.status}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentRequests.map((request, index) => (
                <motion.tr
                  key={request.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      <span className="font-medium text-slate-900 dark:text-white">
                        {t.leaveTypes[request.type as keyof typeof t.leaveTypes]}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 text-sm text-slate-600 dark:text-slate-400">
                    {formatDate(new Date(request.startDate), language)} -{' '}
                    {formatDate(new Date(request.endDate), language)}
                  </td>
                  <td className="py-4">
                    <Badge variant="default">{request.totalDays}</Badge>
                  </td>
                  <td className="py-4">
                    <StatusBadge status={request.status as 'PENDING' | 'APPROVED' | 'REJECTED'} />
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// QUICK ACTIONS
// ============================================================================

function QuickActions() {
  const { language } = usePreferencesStore();
  const t = useTranslation();

  const actions = [
    {
      label: t.newRequest,
      description: language === 'fr' ? 'Soumettre une nouvelle demande' : 'Submit a new request',
      icon: PlusCircle,
      href: '/requests/new',
      color: 'bg-primary text-white hover:bg-primary/90',
    },
    {
      label: language === 'fr' ? 'Voir mes demandes' : 'View my requests',
      description: language === 'fr' ? 'Consulter l\'historique' : 'View history',
      icon: FileText,
      href: '/leaves',
      color: 'bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {actions.map((action, index) => (
        <motion.div
          key={action.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + index * 0.1 }}
        >
          <Link to={action.href}>
            <div
              className={cn(
                'flex items-center gap-4 rounded-xl p-4 transition-all',
                action.color
              )}
            >
              <action.icon className="h-6 w-6" />
              <div>
                <p className="font-semibold">{action.label}</p>
                <p className="text-sm opacity-80">{action.description}</p>
              </div>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

// ============================================================================
// MAIN DASHBOARD COMPONENT
// ============================================================================

export function Dashboard() {
  const t = useTranslation();
  const { language } = usePreferencesStore();
  const { user } = useAuthStore();
  const { balances, requests } = useLeaveStore();

  // Calculate stats
  const stats = useMemo(() => {
    const annualBalance = balances.find((b) => b.type === 'ANNUAL');
    const available = annualBalance
      ? annualBalance.entitled - annualBalance.used - annualBalance.pending
      : 0;
    const pendingCount = requests.filter((r) => r.status === 'PENDING').length;
    const approvedCount = requests.filter((r) => r.status === 'APPROVED').length;
    const totalUsed = balances.reduce((sum, b) => sum + b.used, 0);

    return { available, pendingCount, approvedCount, totalUsed };
  }, [balances, requests]);

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Welcome Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          {language === 'fr' ? 'Bonjour' : 'Hello'}, {user?.firstName}! 👋
        </h1>
        <p className="mt-1 text-slate-500">
          {language === 'fr'
            ? 'Voici un aperçu de vos congés'
            : "Here's an overview of your leave"}
        </p>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants}>
        <QuickActions />
      </motion.div>

      {/* Stat Cards Grid */}
      <motion.div
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        variants={containerVariants}
      >
        <StatCard
          title={t.available}
          value={stats.available}
          subtitle={language === 'fr' ? 'jours de congé annuel' : 'annual leave days'}
          icon={<CalendarDays className="h-6 w-6 text-white" />}
          iconBgColor="bg-gradient-to-br from-primary to-primary/80"
        />
        <StatCard
          title={t.pending}
          value={stats.pendingCount}
          subtitle={language === 'fr' ? 'demandes en attente' : 'pending requests'}
          icon={<Clock className="h-6 w-6 text-white" />}
          iconBgColor="bg-gradient-to-br from-amber-500 to-amber-600"
        />
        <StatCard
          title={language === 'fr' ? 'Approuvées' : 'Approved'}
          value={stats.approvedCount}
          subtitle={language === 'fr' ? 'cette année' : 'this year'}
          icon={<CheckCircle2 className="h-6 w-6 text-white" />}
          iconBgColor="bg-gradient-to-br from-emerald-500 to-emerald-600"
        />
        <StatCard
          title={t.used}
          value={stats.totalUsed}
          subtitle={language === 'fr' ? 'jours utilisés' : 'days used'}
          icon={<TrendingUp className="h-6 w-6 text-white" />}
          iconBgColor="bg-gradient-to-br from-slate-600 to-slate-700"
        />
      </motion.div>

      {/* Leave Balances */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>{language === 'fr' ? 'Solde de congés' : 'Leave Balances'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {balances.map((balance) => {
                const available = balance.entitled - balance.used - balance.pending;
                const percentage = (available / balance.entitled) * 100;

                return (
                  <div
                    key={balance.type}
                    className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-900 dark:text-white">
                        {t.leaveTypes[balance.type as keyof typeof t.leaveTypes]}
                      </span>
                      <Badge variant={available > 5 ? 'success' : available > 0 ? 'warning' : 'destructive'}>
                        {available} {language === 'fr' ? 'restants' : 'left'}
                      </Badge>
                    </div>
                    <div className="mt-3">
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70"
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                        />
                      </div>
                      <div className="mt-2 flex justify-between text-xs text-slate-500">
                        <span>
                          {balance.used} {t.used}
                        </span>
                        <span>
                          {balance.entitled} {language === 'fr' ? 'total' : 'total'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Activity */}
      <motion.div variants={itemVariants}>
        <RecentActivity />
      </motion.div>
    </motion.div>
  );
}

export default Dashboard;
