import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  Building2,
  ChevronRight,
  Clock,
  BarChart3,
  PieChart,
  FileWarning,
  UserX,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { usePreferencesStore, useTranslation } from '@/stores';
import { Button, Badge, Card, CardContent, CardHeader } from '@/components/ui';

// ============================================================================
// TYPES
// ============================================================================

interface DepartmentStats {
  id: string;
  name: string;
  totalEmployees: number;
  totalLeaveDays: number;
  avgLeaveDays: number;
  pendingRequests: number;
  onLeaveToday: number;
}

interface ZeroLeaveEmployee {
  id: string;
  name: string;
  department: string;
  hireDate: string;
  daysSinceLastLeave: number;
  leaveBalance: number;
}

interface MonthlyTrend {
  month: string;
  requests: number;
  approved: number;
  rejected: number;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const mockDepartmentStats: DepartmentStats[] = [
  { id: 'dept-001', name: 'Finance', totalEmployees: 12, totalLeaveDays: 45, avgLeaveDays: 3.75, pendingRequests: 3, onLeaveToday: 1 },
  { id: 'dept-002', name: 'IT', totalEmployees: 8, totalLeaveDays: 12, avgLeaveDays: 1.5, pendingRequests: 1, onLeaveToday: 0 },
  { id: 'dept-003', name: 'Ressources Humaines', totalEmployees: 5, totalLeaveDays: 28, avgLeaveDays: 5.6, pendingRequests: 0, onLeaveToday: 1 },
  { id: 'dept-004', name: 'Comptabilité', totalEmployees: 7, totalLeaveDays: 15, avgLeaveDays: 2.14, pendingRequests: 2, onLeaveToday: 0 },
  { id: 'dept-005', name: 'Marketing', totalEmployees: 6, totalLeaveDays: 32, avgLeaveDays: 5.33, pendingRequests: 1, onLeaveToday: 2 },
];

const mockZeroLeaveEmployees: ZeroLeaveEmployee[] = [
  { id: 'usr-008', name: 'Sophie Beaumont', department: 'Finance', hireDate: '2019-06-01', daysSinceLastLeave: 365, leaveBalance: 18 },
  { id: 'usr-009', name: 'Pierre Lafontaine', department: 'IT', hireDate: '2020-03-15', daysSinceLastLeave: 280, leaveBalance: 15 },
  { id: 'usr-010', name: 'Claire Dumont', department: 'IT', hireDate: '2021-01-10', daysSinceLastLeave: 400, leaveBalance: 12 },
  { id: 'usr-011', name: 'Jacques Martin', department: 'Comptabilité', hireDate: '2018-09-01', daysSinceLastLeave: 200, leaveBalance: 18 },
];

const mockMonthlyTrends: MonthlyTrend[] = [
  { month: '2025-08', requests: 15, approved: 12, rejected: 2 },
  { month: '2025-09', requests: 18, approved: 15, rejected: 3 },
  { month: '2025-10', requests: 12, approved: 11, rejected: 1 },
  { month: '2025-11', requests: 20, approved: 17, rejected: 2 },
  { month: '2025-12', requests: 25, approved: 22, rejected: 2 },
  { month: '2026-01', requests: 8, approved: 5, rejected: 1 },
];

// ============================================================================
// KPI WIDGET
// ============================================================================

function KPIWidget({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend, 
  trendLabel,
  variant = 'default',
  to,
}: { 
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: 'up' | 'down';
  trendLabel?: string;
  variant?: 'default' | 'warning' | 'danger' | 'success';
  to?: string;
}) {
  const variantStyles = {
    default: 'border-l-primary',
    warning: 'border-l-amber-500',
    danger: 'border-l-red-500',
    success: 'border-l-emerald-500',
  };

  const Content = (
    <Card className={cn('border-l-4 transition-shadow hover:shadow-md', variantStyles[variant])}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
            <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
            {subtitle && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
            )}
            {trend && trendLabel && (
              <div className={cn('mt-2 flex items-center gap-1 text-xs', trend === 'up' ? 'text-emerald-600' : 'text-red-600')}>
                {trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {trendLabel}
              </div>
            )}
          </div>
          <div className={cn(
            'flex h-12 w-12 items-center justify-center rounded-xl',
            variant === 'warning' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30' :
            variant === 'danger' ? 'bg-red-100 text-red-600 dark:bg-red-900/30' :
            variant === 'success' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30' :
            'bg-primary/10 text-primary'
          )}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
        {to && (
          <div className="mt-3 flex items-center text-xs text-primary">
            <span>Voir le rapport</span>
            <ChevronRight className="h-3 w-3" />
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (to) {
    return <Link to={to}>{Content}</Link>;
  }
  return Content;
}

// ============================================================================
// ZERO LEAVE ALERT WIDGET
// ============================================================================

function ZeroLeaveAlert() {
  const { language } = usePreferencesStore();

  return (
    <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <h3 className="font-semibold text-red-800 dark:text-red-200">
            {language === 'fr' ? 'Alerte: Employés sans congé' : 'Alert: Zero-Leave Employees'}
          </h3>
        </div>
        <p className="text-sm text-red-700 dark:text-red-300">
          {language === 'fr' 
            ? `${mockZeroLeaveEmployees.length} employés n'ont pris aucun congé cette année fiscale (risque de conformité)`
            : `${mockZeroLeaveEmployees.length} employees have taken 0 days of leave this fiscal year (compliance risk)`}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {mockZeroLeaveEmployees.slice(0, 3).map((emp) => (
            <div 
              key={emp.id}
              className="flex items-center justify-between rounded-lg bg-white/50 p-2 dark:bg-slate-900/50"
            >
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 text-xs font-medium text-red-600 dark:bg-red-900/50">
                  {emp.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{emp.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{emp.department}</p>
                </div>
              </div>
              <Badge variant="destructive" className="text-xs">
                {emp.leaveBalance} {language === 'fr' ? 'jours restants' : 'days left'}
              </Badge>
            </div>
          ))}
        </div>
        <Link 
          to="/hr/reports/zero-leave"
          className="mt-4 flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-white py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-800 dark:bg-transparent dark:hover:bg-red-950/50"
        >
          {language === 'fr' ? 'Voir le rapport complet' : 'View Full Report'}
          <ChevronRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// DEPARTMENT LOAD WIDGET
// ============================================================================

function DepartmentLoadWidget() {
  const { language } = usePreferencesStore();

  const maxDays = Math.max(...mockDepartmentStats.map(d => d.totalLeaveDays));

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {language === 'fr' ? 'Charge par département' : 'Department Load'}
            </h3>
          </div>
          <Link to="/hr/reports/departments">
            <Button variant="ghost" size="sm" className="gap-1 text-xs">
              {language === 'fr' ? 'Détails' : 'Details'}
              <ChevronRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === 'fr' ? 'Jours de congé pris par département' : 'Leave days taken per department'}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockDepartmentStats.sort((a, b) => b.totalLeaveDays - a.totalLeaveDays).map((dept) => (
            <div key={dept.id} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-300">{dept.name}</span>
                <span className="text-slate-500 dark:text-slate-400">
                  {dept.totalLeaveDays} {language === 'fr' ? 'jours' : 'days'}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(dept.totalLeaveDays / maxDays) * 100}%` }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="h-full bg-primary"
                />
              </div>
              <div className="flex gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span>{dept.totalEmployees} {language === 'fr' ? 'employés' : 'employees'}</span>
                <span>Moy: {dept.avgLeaveDays.toFixed(1)} {language === 'fr' ? 'j/emp' : 'd/emp'}</span>
                {dept.onLeaveToday > 0 && (
                  <span className="text-amber-600">{dept.onLeaveToday} {language === 'fr' ? 'absent(s)' : 'absent'}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// MONTHLY TRENDS WIDGET
// ============================================================================

function MonthlyTrendsWidget() {
  const { language } = usePreferencesStore();

  const maxRequests = Math.max(...mockMonthlyTrends.map(t => t.requests));

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-slate-900 dark:text-white">
            {language === 'fr' ? 'Tendances mensuelles' : 'Monthly Trends'}
          </h3>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-2 h-32">
          {mockMonthlyTrends.map((trend, index) => {
            const height = (trend.requests / maxRequests) * 100;
            const approvedHeight = (trend.approved / trend.requests) * height;
            
            return (
              <div key={trend.month} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex flex-col items-center" style={{ height: '100px' }}>
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="w-full relative bg-slate-200 dark:bg-slate-700 rounded-t"
                  >
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${approvedHeight}%` }}
                      transition={{ duration: 0.3, delay: index * 0.05 + 0.1 }}
                      className="absolute bottom-0 w-full bg-primary rounded-t"
                    />
                  </motion.div>
                </div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  {new Date(trend.month).toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US', { month: 'short' })}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-slate-600 dark:text-slate-400">{language === 'fr' ? 'Approuvées' : 'Approved'}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 rounded-full bg-slate-200 dark:bg-slate-700" />
            <span className="text-slate-600 dark:text-slate-400">{language === 'fr' ? 'Total demandes' : 'Total Requests'}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// PENDING OVERVIEW
// ============================================================================

function PendingOverview() {
  const { language } = usePreferencesStore();

  const totalPending = mockDepartmentStats.reduce((sum, d) => sum + d.pendingRequests, 0);
  const totalOnLeave = mockDepartmentStats.reduce((sum, d) => sum + d.onLeaveToday, 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-amber-600" />
          <h3 className="font-semibold text-slate-900 dark:text-white">
            {language === 'fr' ? 'Aperçu aujourd\'hui' : 'Today\'s Overview'}
          </h3>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-amber-50 p-4 dark:bg-amber-950/30">
            <p className="text-2xl font-bold text-amber-600">{totalPending}</p>
            <p className="text-sm text-amber-700 dark:text-amber-400">
              {language === 'fr' ? 'Demandes en attente' : 'Pending Requests'}
            </p>
          </div>
          <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-950/30">
            <p className="text-2xl font-bold text-blue-600">{totalOnLeave}</p>
            <p className="text-sm text-blue-700 dark:text-blue-400">
              {language === 'fr' ? 'En congé aujourd\'hui' : 'On Leave Today'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function HRAnalytics() {
  const { language } = usePreferencesStore();

  const totalEmployees = mockDepartmentStats.reduce((sum, d) => sum + d.totalEmployees, 0);
  const totalLeaveDays = mockDepartmentStats.reduce((sum, d) => sum + d.totalLeaveDays, 0);
  const avgLeaveDays = (totalLeaveDays / totalEmployees).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {language === 'fr' ? 'Analytique RH' : 'HR Analytics'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {language === 'fr' 
            ? 'Vue d\'ensemble des congés et statistiques de l\'organisation'
            : 'Organization-wide leave overview and statistics'}
        </p>
      </div>

      {/* Top KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPIWidget
          title={language === 'fr' ? 'Total employés' : 'Total Employees'}
          value={totalEmployees}
          icon={Users}
          variant="default"
        />
        <KPIWidget
          title={language === 'fr' ? 'Jours de congé pris' : 'Leave Days Taken'}
          value={totalLeaveDays}
          subtitle={language === 'fr' ? 'Cette année fiscale' : 'This fiscal year'}
          icon={Calendar}
          trend="up"
          trendLabel="+12% vs dernier mois"
          variant="success"
        />
        <KPIWidget
          title={language === 'fr' ? 'Moyenne par employé' : 'Avg per Employee'}
          value={`${avgLeaveDays}j`}
          icon={BarChart3}
          variant="default"
        />
        <KPIWidget
          title={language === 'fr' ? 'Alerte 0 congé' : 'Zero-Leave Alert'}
          value={mockZeroLeaveEmployees.length}
          subtitle={language === 'fr' ? 'Risque de conformité' : 'Compliance risk'}
          icon={FileWarning}
          variant="danger"
          to="/hr/reports/zero-leave"
        />
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Zero Leave Alert */}
        <ZeroLeaveAlert />

        {/* Department Load */}
        <DepartmentLoadWidget />
      </div>

      {/* Second Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Monthly Trends - Takes 2 columns */}
        <div className="lg:col-span-2">
          <MonthlyTrendsWidget />
        </div>

        {/* Pending Overview */}
        <PendingOverview />
      </div>
    </div>
  );
}

export default HRAnalytics;
