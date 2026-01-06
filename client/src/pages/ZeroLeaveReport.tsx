import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  AlertTriangle,
  User,
  Calendar,
  Building2,
  Clock,
  Mail,
  ChevronRight,
  Download,
  FileText,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { usePreferencesStore } from '@/stores';
import { Button, Badge, Card, CardContent, CardHeader } from '@/components/ui';

// ============================================================================
// TYPES
// ============================================================================

interface ZeroLeaveEmployee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  jobTitle: string;
  hireDate: string;
  daysSinceLastLeave: number;
  leaveBalance: {
    annual: number;
    sick: number;
  };
  lastLeaveDate?: string;
  riskLevel: 'high' | 'medium' | 'low';
}

// ============================================================================
// MOCK DATA
// ============================================================================

const mockZeroLeaveEmployees: ZeroLeaveEmployee[] = [
  {
    id: 'usr-008',
    firstName: 'Sophie',
    lastName: 'Beaumont',
    email: 'sophie.beaumont@haiti.gov.ht',
    department: 'Finance',
    jobTitle: 'Contrôleur de Gestion',
    hireDate: '2019-06-01',
    daysSinceLastLeave: 365,
    leaveBalance: { annual: 18, sick: 15 },
    riskLevel: 'high',
  },
  {
    id: 'usr-009',
    firstName: 'Pierre',
    lastName: 'Lafontaine',
    email: 'pierre.lafontaine@haiti.gov.ht',
    department: 'IT',
    jobTitle: 'Développeur Senior',
    hireDate: '2020-03-15',
    daysSinceLastLeave: 280,
    leaveBalance: { annual: 15, sick: 15 },
    lastLeaveDate: '2025-04-01',
    riskLevel: 'high',
  },
  {
    id: 'usr-010',
    firstName: 'Claire',
    lastName: 'Dumont',
    email: 'claire.dumont@haiti.gov.ht',
    department: 'IT',
    jobTitle: 'Analyste Système',
    hireDate: '2021-01-10',
    daysSinceLastLeave: 400,
    leaveBalance: { annual: 12, sick: 15 },
    riskLevel: 'high',
  },
  {
    id: 'usr-011',
    firstName: 'Jacques',
    lastName: 'Martin',
    email: 'jacques.martin@haiti.gov.ht',
    department: 'Comptabilité',
    jobTitle: 'Comptable',
    hireDate: '2018-09-01',
    daysSinceLastLeave: 200,
    leaveBalance: { annual: 18, sick: 15 },
    lastLeaveDate: '2025-06-15',
    riskLevel: 'medium',
  },
  {
    id: 'usr-012',
    firstName: 'Marie',
    lastName: 'Celestin',
    email: 'marie.celestin@haiti.gov.ht',
    department: 'Marketing',
    jobTitle: 'Responsable Communication',
    hireDate: '2022-02-01',
    daysSinceLastLeave: 150,
    leaveBalance: { annual: 12, sick: 15 },
    lastLeaveDate: '2025-08-10',
    riskLevel: 'low',
  },
];

// ============================================================================
// RISK BADGE
// ============================================================================

function RiskBadge({ level }: { level: 'high' | 'medium' | 'low' }) {
  const { language } = usePreferencesStore();

  const config = {
    high: {
      label: { fr: 'Risque élevé', en: 'High Risk' },
      variant: 'destructive' as const,
    },
    medium: {
      label: { fr: 'Risque moyen', en: 'Medium Risk' },
      variant: 'warning' as const,
    },
    low: {
      label: { fr: 'Risque faible', en: 'Low Risk' },
      variant: 'default' as const,
    },
  };

  return (
    <Badge variant={config[level].variant}>
      {config[level].label[language]}
    </Badge>
  );
}

// ============================================================================
// EMPLOYEE ROW
// ============================================================================

function EmployeeRow({ employee, index }: { employee: ZeroLeaveEmployee; index: number }) {
  const { language } = usePreferencesStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className={cn(
        'transition-all hover:shadow-md',
        employee.riskLevel === 'high' && 'border-l-4 border-l-red-500'
      )}>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Left: Employee Info */}
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <User className="h-6 w-6 text-slate-600 dark:text-slate-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {employee.firstName} {employee.lastName}
                  </h3>
                  <RiskBadge level={employee.riskLevel} />
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {employee.jobTitle} • {employee.department}
                </p>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {employee.email}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {language === 'fr' ? 'Embauché le' : 'Hired'}: {formatDate(employee.hireDate, language)}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Stats & Actions */}
            <div className="flex flex-col items-end gap-2 lg:items-center lg:flex-row lg:gap-6">
              <div className="text-right lg:text-center">
                <p className="text-2xl font-bold text-red-600">{employee.daysSinceLastLeave}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'fr' ? 'jours sans congé' : 'days without leave'}
                </p>
              </div>
              <div className="text-right lg:text-center">
                <p className="text-lg font-semibold text-slate-900 dark:text-white">{employee.leaveBalance.annual}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'fr' ? 'jours disponibles' : 'days available'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild>
                  <a href={`mailto:${employee.email}`}>
                    <Mail className="h-4 w-4" />
                  </a>
                </Button>
                <Link to={`/team/member/${employee.id}`}>
                  <Button size="sm" className="gap-1">
                    {language === 'fr' ? 'Voir profil' : 'View Profile'}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function ZeroLeaveReport() {
  const { language } = usePreferencesStore();

  const highRiskCount = mockZeroLeaveEmployees.filter(e => e.riskLevel === 'high').length;
  const mediumRiskCount = mockZeroLeaveEmployees.filter(e => e.riskLevel === 'medium').length;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link 
        to="/hr/analytics" 
        className="inline-flex items-center gap-2 text-sm text-slate-600 transition-colors hover:text-primary dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        {language === 'fr' ? 'Retour à l\'analytique' : 'Back to Analytics'}
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-900/30">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {language === 'fr' ? 'Rapport: Employés sans congé' : 'Report: Zero-Leave Employees'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {language === 'fr' 
                  ? 'Employés n\'ayant pris aucun congé cette année fiscale'
                  : 'Employees who have taken no leave this fiscal year'}
              </p>
            </div>
          </div>
        </div>
        
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          {language === 'fr' ? 'Exporter CSV' : 'Export CSV'}
        </Button>
      </div>

      {/* Alert Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
          <div>
            <h3 className="font-semibold text-red-800 dark:text-red-200">
              {language === 'fr' ? 'Alerte de conformité' : 'Compliance Alert'}
            </h3>
            <p className="mt-1 text-sm text-red-700 dark:text-red-300">
              {language === 'fr' 
                ? `Les employés doivent prendre leurs congés annuels. ${highRiskCount} employé(s) sont en situation de risque élevé.`
                : `Employees must take their annual leave. ${highRiskCount} employee(s) are at high risk.`}
            </p>
            <div className="mt-3 flex gap-4 text-sm">
              <span className="flex items-center gap-1 text-red-700 dark:text-red-300">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {highRiskCount} {language === 'fr' ? 'risque élevé' : 'high risk'}
              </span>
              <span className="flex items-center gap-1 text-amber-700 dark:text-amber-300">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {mediumRiskCount} {language === 'fr' ? 'risque moyen' : 'medium risk'}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{mockZeroLeaveEmployees.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'fr' ? 'Total employés' : 'Total Employees'}
            </p>
          </CardContent>
        </Card>
        <Card className="border-red-200 dark:border-red-800">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-red-600">{highRiskCount}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'fr' ? 'Risque élevé' : 'High Risk'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-slate-900 dark:text-white">
              {Math.round(mockZeroLeaveEmployees.reduce((sum, e) => sum + e.daysSinceLastLeave, 0) / mockZeroLeaveEmployees.length)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'fr' ? 'Moy. jours sans congé' : 'Avg Days No Leave'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-slate-900 dark:text-white">
              {mockZeroLeaveEmployees.reduce((sum, e) => sum + e.leaveBalance.annual, 0)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'fr' ? 'Jours à utiliser' : 'Days to Use'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Employee List */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
          {language === 'fr' ? 'Liste des employés' : 'Employee List'}
        </h2>
        <div className="space-y-4">
          {mockZeroLeaveEmployees.map((employee, index) => (
            <EmployeeRow key={employee.id} employee={employee} index={index} />
          ))}
        </div>
      </div>

      {/* Recommended Actions */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {language === 'fr' ? 'Actions recommandées' : 'Recommended Actions'}
          </h2>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <FileText className="mt-0.5 h-4 w-4 text-primary" />
              <span className="text-slate-600 dark:text-slate-300">
                {language === 'fr' 
                  ? 'Envoyer un rappel automatique aux employés à risque élevé concernant leur solde de congés'
                  : 'Send automatic reminder to high-risk employees about their leave balance'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <FileText className="mt-0.5 h-4 w-4 text-primary" />
              <span className="text-slate-600 dark:text-slate-300">
                {language === 'fr' 
                  ? 'Planifier une réunion avec les managers des départements concernés'
                  : 'Schedule a meeting with managers of affected departments'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <FileText className="mt-0.5 h-4 w-4 text-primary" />
              <span className="text-slate-600 dark:text-slate-300">
                {language === 'fr' 
                  ? 'Considérer une politique de congés obligatoires pour assurer la conformité'
                  : 'Consider mandatory leave policy to ensure compliance'}
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

export default ZeroLeaveReport;
