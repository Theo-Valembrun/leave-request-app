import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Settings,
  Shield,
  Users,
  Calendar,
  CalendarDays,
  Clock,
  Bell,
  Database,
  RefreshCw,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Briefcase,
  Globe,
  Lock,
  Mail,
  Server,
  Award,
  Star,
  TrendingUp,
  Flag,
  Repeat,
  FileText,
  PartyPopper,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePreferencesStore } from '@/stores';
import { Button, Badge, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';

// ============================================================================
// TYPES
// ============================================================================

interface Department {
  id: string;
  name: string;
  code: string;
  managerId?: string;
  managerName?: string;
  employeeCount: number;
  isActive: boolean;
  createdAt: string;
}

// Public Holiday - Not counted in leave days
export interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD or MM-DD for recurring
  type: 'fixed' | 'decree' | 'special'; // fixed = annual, decree = by government decree, special = one-time
  description?: string;
  isRecurring: boolean; // true for annual holidays like Independence Day
  year?: number; // Only for non-recurring (decree/special) holidays
  source?: string; // e.g., "Décret présidentiel du 15 janvier 2026"
  isActive: boolean;
  createdAt: string;
}

// Leave Class / Level for employees
export interface LeaveClass {
  id: string;
  name: string;
  code: string;
  level: number; // Hierarchy level (1 = entry, higher = senior)
  description: string;
  entitlements: {
    annualLeave: number;
    sickLeave: number;
    maternityLeave: number; // in weeks
    paternityLeave: number; // in days
    bereavementLeave: number;
    unpaidLeaveMax: number;
  };
  color: string;
  isDefault: boolean;
  isActive: boolean;
  employeeCount: number;
  createdAt: string;
}

interface SystemSetting {
  id: string;
  key: string;
  label: string;
  value: string | number | boolean;
  type: 'text' | 'number' | 'boolean' | 'select';
  options?: { value: string; label: string }[];
  description: string;
  category: 'leave' | 'notification' | 'system' | 'security';
}

// ============================================================================
// MOCK DATA
// ============================================================================

const mockDepartments: Department[] = [
  {
    id: 'dept-001',
    name: 'Ressources Humaines',
    code: 'RH',
    managerId: 'user-003',
    managerName: 'Marie Claire',
    employeeCount: 12,
    isActive: true,
    createdAt: '2024-01-15',
  },
  {
    id: 'dept-002',
    name: 'Technologie de l\'Information',
    code: 'IT',
    managerId: 'user-005',
    managerName: 'Jean Baptiste',
    employeeCount: 25,
    isActive: true,
    createdAt: '2024-01-15',
  },
  {
    id: 'dept-003',
    name: 'Finance et Comptabilité',
    code: 'FIN',
    managerId: 'user-007',
    managerName: 'Sophie Laurent',
    employeeCount: 8,
    isActive: true,
    createdAt: '2024-02-01',
  },
  {
    id: 'dept-004',
    name: 'Marketing',
    code: 'MKT',
    managerId: 'user-009',
    managerName: 'Pierre Duval',
    employeeCount: 15,
    isActive: true,
    createdAt: '2024-03-10',
  },
  {
    id: 'dept-005',
    name: 'Opérations',
    code: 'OPS',
    employeeCount: 45,
    isActive: true,
    createdAt: '2024-01-15',
  },
  {
    id: 'dept-006',
    name: 'Service Client',
    code: 'SC',
    employeeCount: 20,
    isActive: false,
    createdAt: '2024-04-20',
  },
];

// Mock Leave Classes
const mockLeaveClasses: LeaveClass[] = [
  {
    id: 'class-001',
    name: 'Stagiaire',
    code: 'STG',
    level: 1,
    description: 'Niveau d\'entrée - Stagiaires et apprentis',
    entitlements: {
      annualLeave: 10,
      sickLeave: 5,
      maternityLeave: 12,
      paternityLeave: 2,
      bereavementLeave: 3,
      unpaidLeaveMax: 5,
    },
    color: 'bg-slate-500',
    isDefault: false,
    isActive: true,
    employeeCount: 8,
    createdAt: '2024-01-01',
  },
  {
    id: 'class-002',
    name: 'Employé Standard',
    code: 'EMP',
    level: 2,
    description: 'Niveau standard - Employés réguliers',
    entitlements: {
      annualLeave: 15,
      sickLeave: 15,
      maternityLeave: 12,
      paternityLeave: 3,
      bereavementLeave: 5,
      unpaidLeaveMax: 10,
    },
    color: 'bg-blue-500',
    isDefault: true,
    isActive: true,
    employeeCount: 85,
    createdAt: '2024-01-01',
  },
  {
    id: 'class-003',
    name: 'Cadre',
    code: 'CAD',
    level: 3,
    description: 'Niveau cadre - Responsables et chefs d\'équipe',
    entitlements: {
      annualLeave: 20,
      sickLeave: 20,
      maternityLeave: 14,
      paternityLeave: 5,
      bereavementLeave: 7,
      unpaidLeaveMax: 15,
    },
    color: 'bg-purple-500',
    isDefault: false,
    isActive: true,
    employeeCount: 25,
    createdAt: '2024-01-01',
  },
  {
    id: 'class-004',
    name: 'Cadre Supérieur',
    code: 'SUP',
    level: 4,
    description: 'Niveau supérieur - Directeurs et managers senior',
    entitlements: {
      annualLeave: 25,
      sickLeave: 25,
      maternityLeave: 16,
      paternityLeave: 7,
      bereavementLeave: 10,
      unpaidLeaveMax: 20,
    },
    color: 'bg-amber-500',
    isDefault: false,
    isActive: true,
    employeeCount: 12,
    createdAt: '2024-01-01',
  },
  {
    id: 'class-005',
    name: 'Direction',
    code: 'DIR',
    level: 5,
    description: 'Niveau direction - Membres du comité exécutif',
    entitlements: {
      annualLeave: 30,
      sickLeave: 30,
      maternityLeave: 18,
      paternityLeave: 10,
      bereavementLeave: 14,
      unpaidLeaveMax: 30,
    },
    color: 'bg-red-500',
    isDefault: false,
    isActive: true,
    employeeCount: 5,
    createdAt: '2024-01-01',
  },
];

// Mock Haitian Public Holidays
const mockHolidays: Holiday[] = [
  // Fixed Annual Holidays (Jours fériés légaux)
  {
    id: 'hol-001',
    name: 'Jour de l\'Indépendance',
    date: '01-01',
    type: 'fixed',
    description: 'Commémoration de l\'indépendance d\'Haïti (1er janvier 1804)',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-002',
    name: 'Jour des Aïeux',
    date: '01-02',
    type: 'fixed',
    description: 'Hommage aux fondateurs de la nation haïtienne',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-003',
    name: 'Mardi Gras / Carnaval',
    date: '02-28', // Variable - depends on Easter
    type: 'fixed',
    description: 'Jour de Carnaval (date variable selon le calendrier)',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-004',
    name: 'Mercredi des Cendres',
    date: '03-01', // Variable - depends on Easter
    type: 'fixed',
    description: 'Premier jour du Carême',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-005',
    name: 'Vendredi Saint',
    date: '04-14', // Variable - depends on Easter
    type: 'fixed',
    description: 'Vendredi précédant Pâques',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-006',
    name: 'Fête du Travail et de l\'Agriculture',
    date: '05-01',
    type: 'fixed',
    description: 'Journée internationale des travailleurs',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-007',
    name: 'Fête du Drapeau et de l\'Université',
    date: '05-18',
    type: 'fixed',
    description: 'Création du drapeau haïtien à l\'Arcahaie (1803)',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-008',
    name: 'Ascension',
    date: '05-25', // Variable - 40 days after Easter
    type: 'fixed',
    description: 'Ascension du Christ (date variable)',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-009',
    name: 'Fête-Dieu / Corpus Christi',
    date: '06-08', // Variable
    type: 'fixed',
    description: 'Fête du Saint-Sacrement',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-010',
    name: 'Assomption',
    date: '08-15',
    type: 'fixed',
    description: 'Assomption de la Vierge Marie',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-011',
    name: 'Anniversaire de la mort de Dessalines',
    date: '10-17',
    type: 'fixed',
    description: 'Hommage à Jean-Jacques Dessalines, père de l\'indépendance',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-012',
    name: 'Toussaint',
    date: '11-01',
    type: 'fixed',
    description: 'Fête de tous les saints',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-013',
    name: 'Jour des Morts',
    date: '11-02',
    type: 'fixed',
    description: 'Commémoration des défunts',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-014',
    name: 'Bataille de Vertières',
    date: '11-18',
    type: 'fixed',
    description: 'Victoire décisive de la guerre d\'indépendance (1803)',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-015',
    name: 'Noël',
    date: '12-25',
    type: 'fixed',
    description: 'Fête de la Nativité',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  // Example decree holiday
  {
    id: 'hol-016',
    name: 'Jour de deuil national',
    date: '2026-01-12',
    type: 'decree',
    description: 'Commémoration du séisme de 2010',
    isRecurring: false,
    year: 2026,
    source: 'Arrêté présidentiel du 5 janvier 2026',
    isActive: true,
    createdAt: '2026-01-05',
  },
];

const mockSettings: SystemSetting[] = [
  // Leave Settings
  {
    id: 'set-001',
    key: 'annual_leave_days',
    label: 'Jours de congé annuel',
    value: 15,
    type: 'number',
    description: 'Nombre de jours de congé annuel par défaut',
    category: 'leave',
  },
  {
    id: 'set-002',
    key: 'sick_leave_days',
    label: 'Jours de congé maladie',
    value: 15,
    type: 'number',
    description: 'Nombre de jours de congé maladie par an',
    category: 'leave',
  },
  {
    id: 'set-003',
    key: 'maternity_leave_days',
    label: 'Congé maternité (semaines)',
    value: 12,
    type: 'number',
    description: 'Durée du congé maternité en semaines',
    category: 'leave',
  },
  {
    id: 'set-004',
    key: 'paternity_leave_days',
    label: 'Congé paternité (jours)',
    value: 3,
    type: 'number',
    description: 'Durée du congé paternité en jours',
    category: 'leave',
  },
  {
    id: 'set-005',
    key: 'require_medical_certificate',
    label: 'Certificat médical requis',
    value: true,
    type: 'boolean',
    description: 'Exiger un certificat médical pour les congés maladie > 3 jours',
    category: 'leave',
  },
  // Notification Settings
  {
    id: 'set-006',
    key: 'email_notifications',
    label: 'Notifications par email',
    value: true,
    type: 'boolean',
    description: 'Envoyer des notifications par email',
    category: 'notification',
  },
  {
    id: 'set-007',
    key: 'reminder_days_before',
    label: 'Rappel avant congé (jours)',
    value: 3,
    type: 'number',
    description: 'Jours avant le début du congé pour envoyer un rappel',
    category: 'notification',
  },
  {
    id: 'set-008',
    key: 'pending_approval_reminder',
    label: 'Rappel approbation en attente (heures)',
    value: 48,
    type: 'number',
    description: 'Heures avant d\'envoyer un rappel pour les demandes en attente',
    category: 'notification',
  },
  // System Settings
  {
    id: 'set-009',
    key: 'default_language',
    label: 'Langue par défaut',
    value: 'fr',
    type: 'select',
    options: [
      { value: 'fr', label: 'Français' },
      { value: 'en', label: 'English' },
      { value: 'ht', label: 'Kreyòl' },
    ],
    description: 'Langue par défaut de l\'application',
    category: 'system',
  },
  {
    id: 'set-010',
    key: 'fiscal_year_start',
    label: 'Début année fiscale',
    value: 'october',
    type: 'select',
    options: [
      { value: 'january', label: 'Janvier' },
      { value: 'april', label: 'Avril' },
      { value: 'july', label: 'Juillet' },
      { value: 'october', label: 'Octobre' },
    ],
    description: 'Mois de début de l\'année fiscale pour le calcul des congés',
    category: 'system',
  },
  // Security Settings
  {
    id: 'set-011',
    key: 'session_timeout',
    label: 'Expiration session (minutes)',
    value: 30,
    type: 'number',
    description: 'Durée d\'inactivité avant déconnexion automatique',
    category: 'security',
  },
  {
    id: 'set-012',
    key: 'require_2fa',
    label: 'Authentification 2FA',
    value: false,
    type: 'boolean',
    description: 'Exiger l\'authentification à deux facteurs',
    category: 'security',
  },
];

// ============================================================================
// DEPARTMENT FORM MODAL
// ============================================================================

interface DepartmentFormProps {
  department?: Department | null;
  onSave: (data: Partial<Department>) => void;
  onClose: () => void;
}

function DepartmentForm({ department, onSave, onClose }: DepartmentFormProps) {
  const { language } = usePreferencesStore();
  const [formData, setFormData] = useState({
    name: department?.name || '',
    code: department?.code || '',
    managerName: department?.managerName || '',
    isActive: department?.isActive ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...department,
      ...formData,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {department ? (language === 'fr' ? 'Modifier Département' : 'Edit Department') : (language === 'fr' ? 'Nouveau Département' : 'New Department')}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {language === 'fr' ? 'Nom du département' : 'Department Name'} *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
              required
              placeholder="ex: Ressources Humaines"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {language === 'fr' ? 'Code' : 'Code'} *
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
              required
              maxLength={5}
              placeholder="ex: RH"
            />
            <p className="mt-1 text-xs text-slate-500">Code court (max 5 caractères)</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {language === 'fr' ? 'Responsable' : 'Manager'}
            </label>
            <input
              type="text"
              value={formData.managerName}
              onChange={(e) => setFormData({ ...formData, managerName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
              placeholder="Nom du responsable"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
            />
            <label htmlFor="isActive" className="text-sm text-slate-700 dark:text-slate-300">
              {language === 'fr' ? 'Département actif' : 'Active Department'}
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              {language === 'fr' ? 'Annuler' : 'Cancel'}
            </Button>
            <Button type="submit" variant="primary" className="flex-1 gap-2">
              <Save className="h-4 w-4" />
              {language === 'fr' ? 'Enregistrer' : 'Save'}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ============================================================================
// DEPARTMENT ROW
// ============================================================================

function DepartmentRow({ 
  department, 
  onEdit, 
  onDelete 
}: { 
  department: Department; 
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { language } = usePreferencesStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
    >
      <div className="flex items-center gap-4">
        <div className={cn(
          'flex h-12 w-12 items-center justify-center rounded-xl font-bold text-white',
          department.isActive ? 'bg-primary' : 'bg-slate-400'
        )}>
          {department.code}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-slate-900 dark:text-white">
              {department.name}
            </h4>
            {!department.isActive && (
              <Badge variant="outline" className="text-xs">
                {language === 'fr' ? 'Inactif' : 'Inactive'}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {department.employeeCount} {language === 'fr' ? 'employés' : 'employees'}
            </span>
            {department.managerName && (
              <span className="flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" />
                {department.managerName}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onEdit}>
          <Edit2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onDelete} className="text-red-600 hover:text-red-700 hover:bg-red-50">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}

// ============================================================================
// LEAVE CLASS FORM MODAL
// ============================================================================

interface LeaveClassFormProps {
  leaveClass?: LeaveClass | null;
  onSave: (data: Partial<LeaveClass>) => void;
  onClose: () => void;
}

const colorOptions = [
  { value: 'bg-slate-500', label: 'Gris' },
  { value: 'bg-blue-500', label: 'Bleu' },
  { value: 'bg-purple-500', label: 'Violet' },
  { value: 'bg-amber-500', label: 'Orange' },
  { value: 'bg-red-500', label: 'Rouge' },
  { value: 'bg-emerald-500', label: 'Vert' },
  { value: 'bg-pink-500', label: 'Rose' },
  { value: 'bg-cyan-500', label: 'Cyan' },
];

function LeaveClassForm({ leaveClass, onSave, onClose }: LeaveClassFormProps) {
  const { language } = usePreferencesStore();
  const [formData, setFormData] = useState({
    name: leaveClass?.name || '',
    code: leaveClass?.code || '',
    level: leaveClass?.level || 1,
    description: leaveClass?.description || '',
    entitlements: leaveClass?.entitlements || {
      annualLeave: 15,
      sickLeave: 15,
      maternityLeave: 12,
      paternityLeave: 3,
      bereavementLeave: 5,
      unpaidLeaveMax: 10,
    },
    color: leaveClass?.color || 'bg-blue-500',
    isDefault: leaveClass?.isDefault ?? false,
    isActive: leaveClass?.isActive ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...leaveClass,
      ...formData,
    });
  };

  const handleEntitlementChange = (key: keyof typeof formData.entitlements, value: number) => {
    setFormData({
      ...formData,
      entitlements: {
        ...formData.entitlements,
        [key]: value,
      },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl text-white', formData.color)}>
              <Award className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {leaveClass 
                ? (language === 'fr' ? 'Modifier Classe de Congés' : 'Edit Leave Class') 
                : (language === 'fr' ? 'Nouvelle Classe de Congés' : 'New Leave Class')}
            </h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {language === 'fr' ? 'Nom de la classe' : 'Class Name'} *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                required
                placeholder="ex: Cadre Supérieur"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {language === 'fr' ? 'Code' : 'Code'} *
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                required
                maxLength={4}
                placeholder="ex: SUP"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {language === 'fr' ? 'Niveau hiérarchique' : 'Hierarchy Level'} *
              </label>
              <input
                type="number"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) || 1 })}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                min={1}
                max={10}
                required
              />
              <p className="mt-1 text-xs text-slate-500">1 = entrée, plus élevé = senior</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {language === 'fr' ? 'Couleur' : 'Color'}
              </label>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: color.value })}
                    className={cn(
                      'h-8 w-8 rounded-lg transition-all',
                      color.value,
                      formData.color === color.value ? 'ring-2 ring-offset-2 ring-primary' : ''
                    )}
                    title={color.label}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {language === 'fr' ? 'Description' : 'Description'}
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
              rows={2}
              placeholder={language === 'fr' ? 'Description de cette classe...' : 'Description of this class...'}
            />
          </div>

          {/* Entitlements */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              {language === 'fr' ? 'Allocations de Congés' : 'Leave Entitlements'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {language === 'fr' ? 'Congé Annuel (j)' : 'Annual Leave (d)'}
                </label>
                <input
                  type="number"
                  value={formData.entitlements.annualLeave}
                  onChange={(e) => handleEntitlementChange('annualLeave', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                  min={0}
                  max={60}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {language === 'fr' ? 'Congé Maladie (j)' : 'Sick Leave (d)'}
                </label>
                <input
                  type="number"
                  value={formData.entitlements.sickLeave}
                  onChange={(e) => handleEntitlementChange('sickLeave', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                  min={0}
                  max={60}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {language === 'fr' ? 'Maternité (sem)' : 'Maternity (wk)'}
                </label>
                <input
                  type="number"
                  value={formData.entitlements.maternityLeave}
                  onChange={(e) => handleEntitlementChange('maternityLeave', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                  min={0}
                  max={26}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {language === 'fr' ? 'Paternité (j)' : 'Paternity (d)'}
                </label>
                <input
                  type="number"
                  value={formData.entitlements.paternityLeave}
                  onChange={(e) => handleEntitlementChange('paternityLeave', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                  min={0}
                  max={30}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {language === 'fr' ? 'Deuil (j)' : 'Bereavement (d)'}
                </label>
                <input
                  type="number"
                  value={formData.entitlements.bereavementLeave}
                  onChange={(e) => handleEntitlementChange('bereavementLeave', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                  min={0}
                  max={30}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {language === 'fr' ? 'Sans solde max (j)' : 'Unpaid Max (d)'}
                </label>
                <input
                  type="number"
                  value={formData.entitlements.unpaidLeaveMax}
                  onChange={(e) => handleEntitlementChange('unpaidLeaveMax', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                  min={0}
                  max={90}
                />
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="classIsDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <label htmlFor="classIsDefault" className="text-sm text-slate-700 dark:text-slate-300">
                {language === 'fr' ? 'Classe par défaut pour nouveaux employés' : 'Default class for new employees'}
              </label>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="classIsActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <label htmlFor="classIsActive" className="text-sm text-slate-700 dark:text-slate-300">
                {language === 'fr' ? 'Classe active' : 'Active class'}
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              {language === 'fr' ? 'Annuler' : 'Cancel'}
            </Button>
            <Button type="submit" variant="primary" className="flex-1 gap-2">
              <Save className="h-4 w-4" />
              {language === 'fr' ? 'Enregistrer' : 'Save'}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ============================================================================
// LEAVE CLASS ROW
// ============================================================================

function LeaveClassRow({
  leaveClass,
  onEdit,
  onDelete,
}: {
  leaveClass: LeaveClass;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { language } = usePreferencesStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className={cn(
            'flex h-12 w-12 items-center justify-center rounded-xl text-white font-bold',
            leaveClass.isActive ? leaveClass.color : 'bg-slate-400'
          )}>
            {leaveClass.code}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-medium text-slate-900 dark:text-white">
                {leaveClass.name}
              </h4>
              <Badge variant="outline" className="text-xs">
                {language === 'fr' ? `Niveau ${leaveClass.level}` : `Level ${leaveClass.level}`}
              </Badge>
              {leaveClass.isDefault && (
                <Badge variant="primary" className="text-xs gap-1">
                  <Star className="h-3 w-3" />
                  {language === 'fr' ? 'Défaut' : 'Default'}
                </Badge>
              )}
              {!leaveClass.isActive && (
                <Badge variant="outline" className="text-xs text-slate-500">
                  {language === 'fr' ? 'Inactif' : 'Inactive'}
                </Badge>
              )}
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {leaveClass.description}
            </p>
            <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
              <Users className="h-3.5 w-3.5" />
              {leaveClass.employeeCount} {language === 'fr' ? 'employés' : 'employees'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onEdit}>
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onDelete} 
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            disabled={leaveClass.isDefault}
            title={leaveClass.isDefault ? (language === 'fr' ? 'Impossible de supprimer la classe par défaut' : 'Cannot delete default class') : ''}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Entitlements Summary */}
      <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2">
        <div className="text-center p-2 rounded-lg bg-white dark:bg-slate-900">
          <p className="text-lg font-bold text-primary">{leaveClass.entitlements.annualLeave}</p>
          <p className="text-[10px] text-slate-500 uppercase">{language === 'fr' ? 'Annuel' : 'Annual'}</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-white dark:bg-slate-900">
          <p className="text-lg font-bold text-blue-600">{leaveClass.entitlements.sickLeave}</p>
          <p className="text-[10px] text-slate-500 uppercase">{language === 'fr' ? 'Maladie' : 'Sick'}</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-white dark:bg-slate-900">
          <p className="text-lg font-bold text-pink-600">{leaveClass.entitlements.maternityLeave}s</p>
          <p className="text-[10px] text-slate-500 uppercase">{language === 'fr' ? 'Maternité' : 'Maternity'}</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-white dark:bg-slate-900">
          <p className="text-lg font-bold text-cyan-600">{leaveClass.entitlements.paternityLeave}</p>
          <p className="text-[10px] text-slate-500 uppercase">{language === 'fr' ? 'Paternité' : 'Paternity'}</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-white dark:bg-slate-900">
          <p className="text-lg font-bold text-slate-600">{leaveClass.entitlements.bereavementLeave}</p>
          <p className="text-[10px] text-slate-500 uppercase">{language === 'fr' ? 'Deuil' : 'Bereave'}</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-white dark:bg-slate-900">
          <p className="text-lg font-bold text-amber-600">{leaveClass.entitlements.unpaidLeaveMax}</p>
          <p className="text-[10px] text-slate-500 uppercase">{language === 'fr' ? 'Sans solde' : 'Unpaid'}</p>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// HOLIDAY FORM MODAL
// ============================================================================

interface HolidayFormProps {
  holiday?: Holiday | null;
  onSave: (data: Partial<Holiday>) => void;
  onClose: () => void;
}

const holidayTypeOptions = [
  { value: 'fixed', label: 'Férié légal (annuel)', labelEn: 'Legal Holiday (annual)' },
  { value: 'decree', label: 'Décret gouvernemental', labelEn: 'Government Decree' },
  { value: 'special', label: 'Événement spécial', labelEn: 'Special Event' },
];

function HolidayForm({ holiday, onSave, onClose }: HolidayFormProps) {
  const { language } = usePreferencesStore();
  const currentYear = new Date().getFullYear();
  
  const [formData, setFormData] = useState({
    name: holiday?.name || '',
    date: holiday?.date || '',
    type: holiday?.type || 'fixed' as Holiday['type'],
    description: holiday?.description || '',
    isRecurring: holiday?.isRecurring ?? true,
    year: holiday?.year || currentYear,
    source: holiday?.source || '',
    isActive: holiday?.isActive ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Format date based on recurring status
    let finalDate = formData.date;
    if (formData.isRecurring && formData.date.length === 10) {
      // Convert YYYY-MM-DD to MM-DD for recurring
      finalDate = formData.date.substring(5);
    }
    
    onSave({
      ...holiday,
      ...formData,
      date: finalDate,
      year: formData.isRecurring ? undefined : formData.year,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/30 text-red-600">
              <CalendarDays className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {holiday 
                ? (language === 'fr' ? 'Modifier Jour Férié' : 'Edit Holiday') 
                : (language === 'fr' ? 'Nouveau Jour Férié' : 'New Holiday')}
            </h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {language === 'fr' ? 'Nom du jour férié' : 'Holiday Name'} *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
              required
              placeholder="ex: Jour de l'Indépendance"
            />
          </div>

          {/* Type and Recurring */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {language === 'fr' ? 'Type' : 'Type'} *
              </label>
              <select
                value={formData.type}
                onChange={(e) => {
                  const newType = e.target.value as Holiday['type'];
                  setFormData({ 
                    ...formData, 
                    type: newType,
                    isRecurring: newType === 'fixed',
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
              >
                {holidayTypeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {language === 'fr' ? opt.label : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end pb-2">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="holidayRecurring"
                  checked={formData.isRecurring}
                  onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                  disabled={formData.type === 'fixed'}
                />
                <label htmlFor="holidayRecurring" className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Repeat className="h-4 w-4" />
                  {language === 'fr' ? 'Récurrent chaque année' : 'Recurring yearly'}
                </label>
              </div>
            </div>
          </div>

          {/* Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {language === 'fr' ? 'Date' : 'Date'} *
              </label>
              <input
                type="date"
                value={formData.isRecurring 
                  ? (formData.date.length === 5 ? `${currentYear}-${formData.date}` : formData.date)
                  : formData.date
                }
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                required
              />
              {formData.isRecurring && (
                <p className="mt-1 text-xs text-slate-500">
                  {language === 'fr' 
                    ? 'L\'année sera ignorée pour les jours récurrents' 
                    : 'Year will be ignored for recurring holidays'}
                </p>
              )}
            </div>
            {!formData.isRecurring && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'fr' ? 'Année' : 'Year'}
                </label>
                <input
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || currentYear })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                  min={currentYear}
                  max={currentYear + 5}
                />
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {language === 'fr' ? 'Description' : 'Description'}
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
              rows={2}
              placeholder={language === 'fr' ? 'Description du jour férié...' : 'Holiday description...'}
            />
          </div>

          {/* Source (for decree/special) */}
          {(formData.type === 'decree' || formData.type === 'special') && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                {language === 'fr' ? 'Source / Référence légale' : 'Legal Source / Reference'}
              </label>
              <input
                type="text"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                placeholder={language === 'fr' ? 'ex: Arrêté présidentiel du 15 janvier 2026' : 'e.g., Presidential decree of January 15, 2026'}
              />
            </div>
          )}

          {/* Active */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="holidayActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
            />
            <label htmlFor="holidayActive" className="text-sm text-slate-700 dark:text-slate-300">
              {language === 'fr' ? 'Jour férié actif' : 'Active Holiday'}
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              {language === 'fr' ? 'Annuler' : 'Cancel'}
            </Button>
            <Button type="submit" variant="primary" className="flex-1 gap-2">
              <Save className="h-4 w-4" />
              {language === 'fr' ? 'Enregistrer' : 'Save'}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ============================================================================
// HOLIDAY ROW
// ============================================================================

function HolidayRow({
  holiday,
  onEdit,
  onDelete,
}: {
  holiday: Holiday;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { language } = usePreferencesStore();

  // Format display date
  const formatDate = (date: string, isRecurring: boolean, year?: number) => {
    if (isRecurring) {
      // MM-DD format
      const [month, day] = date.split('-');
      const months = language === 'fr' 
        ? ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
        : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${day} ${months[parseInt(month) - 1]}`;
    } else {
      // Full date
      const d = new Date(date);
      return d.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
  };

  const typeColors = {
    fixed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    decree: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    special: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  };

  const typeLabels = {
    fixed: language === 'fr' ? 'Légal' : 'Legal',
    decree: language === 'fr' ? 'Décret' : 'Decree',
    special: language === 'fr' ? 'Spécial' : 'Special',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex items-center justify-between p-4 rounded-xl transition-colors",
        holiday.isActive 
          ? "bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800"
          : "bg-slate-100 dark:bg-slate-800/30 opacity-60"
      )}
    >
      <div className="flex items-center gap-4">
        <div className={cn(
          'flex h-12 w-12 items-center justify-center rounded-xl font-bold text-white',
          holiday.isActive 
            ? holiday.type === 'fixed' ? 'bg-red-500' : holiday.type === 'decree' ? 'bg-amber-500' : 'bg-purple-500'
            : 'bg-slate-400'
        )}>
          {holiday.isRecurring ? (
            <Repeat className="h-5 w-5" />
          ) : (
            <Flag className="h-5 w-5" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-medium text-slate-900 dark:text-white">
              {holiday.name}
            </h4>
            <Badge className={cn('text-xs', typeColors[holiday.type])}>
              {typeLabels[holiday.type]}
            </Badge>
            {!holiday.isActive && (
              <Badge variant="outline" className="text-xs text-slate-500">
                {language === 'fr' ? 'Inactif' : 'Inactive'}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
            <span className="flex items-center gap-1 font-medium text-primary">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatDate(holiday.date, holiday.isRecurring, holiday.year)}
            </span>
            {holiday.isRecurring && (
              <span className="text-xs">
                ({language === 'fr' ? 'Chaque année' : 'Every year'})
              </span>
            )}
          </div>
          {holiday.description && (
            <p className="text-xs text-slate-400 mt-1 max-w-md truncate">
              {holiday.description}
            </p>
          )}
          {holiday.source && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
              <FileText className="h-3 w-3" />
              {holiday.source}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onEdit}>
          <Edit2 className="h-4 w-4" />
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onDelete} 
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}

// ============================================================================
// SETTINGS SECTION
// ============================================================================

function SettingsSection({ 
  title, 
  icon: Icon, 
  settings,
  onSettingChange,
}: { 
  title: string; 
  icon: React.ElementType;
  settings: SystemSetting[];
  onSettingChange: (id: string, value: string | number | boolean) => void;
}) {
  const { language } = usePreferencesStore();

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Icon className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {settings.map((setting) => (
          <div key={setting.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
            <div className="flex-1 pr-4">
              <p className="font-medium text-slate-900 dark:text-white">
                {setting.label}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {setting.description}
              </p>
            </div>
            <div className="flex-shrink-0">
              {setting.type === 'boolean' ? (
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={setting.value as boolean}
                    onChange={(e) => onSettingChange(setting.id, e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="h-6 w-11 rounded-full bg-slate-200 peer-checked:bg-primary peer-focus:ring-2 peer-focus:ring-primary/20 dark:bg-slate-700 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full" />
                </label>
              ) : setting.type === 'select' ? (
                <select
                  value={setting.value as string}
                  onChange={(e) => onSettingChange(setting.id, e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                >
                  {setting.options?.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={setting.type}
                  value={setting.value as string | number}
                  onChange={(e) => onSettingChange(setting.id, setting.type === 'number' ? Number(e.target.value) : e.target.value)}
                  className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-center focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800"
                />
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// ADMIN ACTION CARD
// ============================================================================

function AdminActionCard({
  icon: Icon,
  title,
  description,
  variant = 'default',
  onClick,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  variant?: 'default' | 'warning' | 'danger';
  onClick: () => void;
}) {
  const variantStyles = {
    default: 'bg-primary/10 text-primary hover:bg-primary/20',
    warning: 'bg-amber-100 text-amber-600 hover:bg-amber-200 dark:bg-amber-900/30',
    danger: 'bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30',
  };

  return (
    <button
      onClick={onClick}
      className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all text-left w-full"
    >
      <div className={cn('p-3 rounded-xl', variantStyles[variant])}>
        <Icon className="h-6 w-6" />
      </div>
      <div className="flex-1">
        <h4 className="font-medium text-slate-900 dark:text-white">{title}</h4>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
      </div>
      <ChevronRight className="h-5 w-5 text-slate-400 self-center" />
    </button>
  );
}

// ============================================================================
// ADMIN PANEL PAGE
// ============================================================================

export function AdminPanel() {
  const { language } = usePreferencesStore();
  const [activeTab, setActiveTab] = useState<'departments' | 'leaveClasses' | 'holidays' | 'settings' | 'actions'>('departments');
  const [departments, setDepartments] = useState(mockDepartments);
  const [leaveClasses, setLeaveClasses] = useState(mockLeaveClasses);
  const [holidays, setHolidays] = useState(mockHolidays);
  const [settings, setSettings] = useState(mockSettings);
  const [showDeptForm, setShowDeptForm] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [showClassForm, setShowClassForm] = useState(false);
  const [editingClass, setEditingClass] = useState<LeaveClass | null>(null);
  const [showHolidayForm, setShowHolidayForm] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);

  const tabs = [
    { id: 'departments' as const, label: language === 'fr' ? 'Départements' : 'Departments', icon: Building2 },
    { id: 'leaveClasses' as const, label: language === 'fr' ? 'Classes de Congés' : 'Leave Classes', icon: Award },
    { id: 'holidays' as const, label: language === 'fr' ? 'Jours Fériés' : 'Holidays', icon: CalendarDays },
    { id: 'settings' as const, label: language === 'fr' ? 'Paramètres' : 'Settings', icon: Settings },
    { id: 'actions' as const, label: language === 'fr' ? 'Actions Admin' : 'Admin Actions', icon: Shield },
  ];

  // Department handlers
  const handleSaveDept = (data: Partial<Department>) => {
    if (editingDept) {
      setDepartments((prev) =>
        prev.map((d) => (d.id === editingDept.id ? { ...d, ...data } as Department : d))
      );
    } else {
      const newDept: Department = {
        id: `dept-${Date.now()}`,
        name: data.name || '',
        code: data.code || '',
        managerName: data.managerName,
        employeeCount: 0,
        isActive: data.isActive ?? true,
        createdAt: new Date().toISOString().split('T')[0],
      };
      setDepartments((prev) => [...prev, newDept]);
    }
    setShowDeptForm(false);
    setEditingDept(null);
  };

  const handleDeleteDept = (id: string) => {
    if (confirm(language === 'fr' ? 'Êtes-vous sûr de vouloir supprimer ce département ?' : 'Are you sure you want to delete this department?')) {
      setDepartments((prev) => prev.filter((d) => d.id !== id));
    }
  };

  // Leave Class handlers
  const handleSaveClass = (data: Partial<LeaveClass>) => {
    // If setting as default, remove default from other classes
    if (data.isDefault) {
      setLeaveClasses((prev) =>
        prev.map((c) => ({ ...c, isDefault: false }))
      );
    }

    if (editingClass) {
      setLeaveClasses((prev) =>
        prev.map((c) => (c.id === editingClass.id ? { ...c, ...data } as LeaveClass : c))
      );
    } else {
      const newClass: LeaveClass = {
        id: `class-${Date.now()}`,
        name: data.name || '',
        code: data.code || '',
        level: data.level || 1,
        description: data.description || '',
        entitlements: data.entitlements || {
          annualLeave: 15,
          sickLeave: 15,
          maternityLeave: 12,
          paternityLeave: 3,
          bereavementLeave: 5,
          unpaidLeaveMax: 10,
        },
        color: data.color || 'bg-blue-500',
        isDefault: data.isDefault ?? false,
        isActive: data.isActive ?? true,
        employeeCount: 0,
        createdAt: new Date().toISOString().split('T')[0],
      };
      setLeaveClasses((prev) => [...prev, newClass]);
    }
    setShowClassForm(false);
    setEditingClass(null);
  };

  const handleDeleteClass = (id: string) => {
    const classToDelete = leaveClasses.find((c) => c.id === id);
    if (classToDelete?.isDefault) {
      alert(language === 'fr' ? 'Impossible de supprimer la classe par défaut.' : 'Cannot delete the default class.');
      return;
    }
    if (classToDelete && classToDelete.employeeCount > 0) {
      alert(language === 'fr' 
        ? `Cette classe est assignée à ${classToDelete.employeeCount} employés. Veuillez d'abord les réassigner.` 
        : `This class is assigned to ${classToDelete.employeeCount} employees. Please reassign them first.`);
      return;
    }
    if (confirm(language === 'fr' ? 'Êtes-vous sûr de vouloir supprimer cette classe ?' : 'Are you sure you want to delete this class?')) {
      setLeaveClasses((prev) => prev.filter((c) => c.id !== id));
    }
  };

  // Holiday handlers
  const handleSaveHoliday = (data: Partial<Holiday>) => {
    if (editingHoliday) {
      setHolidays((prev) =>
        prev.map((h) => (h.id === editingHoliday.id ? { ...h, ...data } as Holiday : h))
      );
    } else {
      const newHoliday: Holiday = {
        id: `hol-${Date.now()}`,
        name: data.name || '',
        date: data.date || '',
        type: data.type || 'special',
        description: data.description,
        isRecurring: data.isRecurring ?? false,
        year: data.year,
        source: data.source,
        isActive: data.isActive ?? true,
        createdAt: new Date().toISOString().split('T')[0],
      };
      setHolidays((prev) => [...prev, newHoliday]);
    }
    setShowHolidayForm(false);
    setEditingHoliday(null);
  };

  const handleDeleteHoliday = (id: string) => {
    if (confirm(language === 'fr' ? 'Êtes-vous sûr de vouloir supprimer ce jour férié ?' : 'Are you sure you want to delete this holiday?')) {
      setHolidays((prev) => prev.filter((h) => h.id !== id));
    }
  };

  // Settings handlers
  const handleSettingChange = (id: string, value: string | number | boolean) => {
    setSettings((prev) =>
      prev.map((s) => (s.id === id ? { ...s, value } : s))
    );
  };

  // Admin action handlers
  const handleAdminAction = (action: string) => {
    switch (action) {
      case 'reset_balances':
        alert(language === 'fr' ? 'Soldes de congés réinitialisés pour tous les employés.' : 'Leave balances reset for all employees.');
        break;
      case 'export_data':
        alert(language === 'fr' ? 'Export des données en cours...' : 'Exporting data...');
        break;
      case 'import_data':
        alert(language === 'fr' ? 'Fonction d\'import disponible.' : 'Import function available.');
        break;
      case 'clear_cache':
        alert(language === 'fr' ? 'Cache vidé avec succès.' : 'Cache cleared successfully.');
        break;
      case 'sync_users':
        alert(language === 'fr' ? 'Synchronisation des utilisateurs...' : 'Syncing users...');
        break;
      case 'backup':
        alert(language === 'fr' ? 'Sauvegarde en cours...' : 'Backup in progress...');
        break;
      default:
        break;
    }
  };

  const leaveSettings = settings.filter((s) => s.category === 'leave');
  const notificationSettings = settings.filter((s) => s.category === 'notification');
  const systemSettings = settings.filter((s) => s.category === 'system');
  const securitySettings = settings.filter((s) => s.category === 'security');

  const activeDepts = departments.filter((d) => d.isActive).length;
  const totalEmployees = departments.reduce((acc, d) => acc + d.employeeCount, 0);
  const activeClasses = leaveClasses.filter((c) => c.isActive).length;
  const activeHolidays = holidays.filter((h) => h.isActive).length;
  const recurringHolidays = holidays.filter((h) => h.isRecurring && h.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {language === 'fr' ? 'Administration' : 'Administration'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            {language === 'fr' 
              ? 'Gestion des départements, jours fériés, classes de congés et paramètres système'
              : 'Manage departments, holidays, leave classes and system settings'}
          </p>
        </div>
        <Badge variant="destructive" className="gap-2 px-3 py-1.5 self-start">
          <Shield className="h-4 w-4" />
          SUPER ADMIN
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{departments.length}</p>
              <p className="text-xs text-slate-500">{language === 'fr' ? 'Départements' : 'Departments'}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <Award className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{activeClasses}</p>
              <p className="text-xs text-slate-500">{language === 'fr' ? 'Classes' : 'Classes'}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
              <CalendarDays className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{activeHolidays}</p>
              <p className="text-xs text-slate-500">{language === 'fr' ? 'Jours Fériés' : 'Holidays'}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalEmployees}</p>
              <p className="text-xs text-slate-500">{language === 'fr' ? 'Employés' : 'Employees'}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{activeDepts}</p>
              <p className="text-xs text-slate-500">{language === 'fr' ? 'Dépts Actifs' : 'Active Depts'}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <Settings className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{settings.length}</p>
              <p className="text-xs text-slate-500">{language === 'fr' ? 'Paramètres' : 'Settings'}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap',
              activeTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'departments' && (
          <motion.div
            key="departments"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Add Department Button */}
            <div className="flex justify-end">
              <Button
                variant="primary"
                className="gap-2"
                onClick={() => {
                  setEditingDept(null);
                  setShowDeptForm(true);
                }}
              >
                <Plus className="h-4 w-4" />
                {language === 'fr' ? 'Nouveau Département' : 'New Department'}
              </Button>
            </div>

            {/* Department List */}
            <div className="space-y-3">
              {departments.map((dept) => (
                <DepartmentRow
                  key={dept.id}
                  department={dept}
                  onEdit={() => {
                    setEditingDept(dept);
                    setShowDeptForm(true);
                  }}
                  onDelete={() => handleDeleteDept(dept.id)}
                />
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'leaveClasses' && (
          <motion.div
            key="leaveClasses"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <TrendingUp className="h-5 w-5 text-amber-600" />
                <div className="text-sm">
                  <p className="font-medium text-amber-800 dark:text-amber-200">
                    {language === 'fr' ? 'Système de niveaux' : 'Level System'}
                  </p>
                  <p className="text-amber-600 dark:text-amber-400">
                    {language === 'fr' 
                      ? 'Assignez une classe à chaque employé pour définir ses droits de congés'
                      : 'Assign a class to each employee to define their leave entitlements'}
                  </p>
                </div>
              </div>
              <Button
                variant="primary"
                className="gap-2"
                onClick={() => {
                  setEditingClass(null);
                  setShowClassForm(true);
                }}
              >
                <Plus className="h-4 w-4" />
                {language === 'fr' ? 'Nouvelle Classe' : 'New Class'}
              </Button>
            </div>

            {/* Leave Class List */}
            <div className="space-y-4">
              {leaveClasses
                .sort((a, b) => a.level - b.level)
                .map((leaveClass) => (
                  <LeaveClassRow
                    key={leaveClass.id}
                    leaveClass={leaveClass}
                    onEdit={() => {
                      setEditingClass(leaveClass);
                      setShowClassForm(true);
                    }}
                    onDelete={() => handleDeleteClass(leaveClass.id)}
                  />
                ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'holidays' && (
          <motion.div
            key="holidays"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Header with info */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <PartyPopper className="h-5 w-5 text-red-600" />
                <div className="text-sm">
                  <p className="font-medium text-red-800 dark:text-red-200">
                    {language === 'fr' ? 'Jours Fériés Chômés' : 'Public Holidays'}
                  </p>
                  <p className="text-red-600 dark:text-red-400">
                    {language === 'fr' 
                      ? 'Les jours fériés ne sont pas décomptés des congés payés'
                      : 'Public holidays are not counted against paid leave'}
                  </p>
                </div>
              </div>
              <Button
                variant="primary"
                className="gap-2"
                onClick={() => {
                  setEditingHoliday(null);
                  setShowHolidayForm(true);
                }}
              >
                <Plus className="h-4 w-4" />
                {language === 'fr' ? 'Nouveau Jour Férié' : 'New Holiday'}
              </Button>
            </div>

            {/* Stats summary */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{recurringHolidays}</p>
                  <p className="text-xs text-slate-500">{language === 'fr' ? 'Jours fériés légaux' : 'Legal holidays'}</p>
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-600">
                    {holidays.filter((h) => h.type === 'decree' && h.isActive).length}
                  </p>
                  <p className="text-xs text-slate-500">{language === 'fr' ? 'Par décret' : 'By decree'}</p>
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">
                    {holidays.filter((h) => h.type === 'special' && h.isActive).length}
                  </p>
                  <p className="text-xs text-slate-500">{language === 'fr' ? 'Spéciaux' : 'Special'}</p>
                </div>
              </Card>
            </div>

            {/* Holiday List - Grouped by type */}
            <div className="space-y-6">
              {/* Fixed/Legal Holidays */}
              <div>
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                  <Flag className="h-4 w-4 text-blue-600" />
                  {language === 'fr' ? 'Jours Fériés Légaux (Annuels)' : 'Legal Holidays (Annual)'}
                </h3>
                <div className="space-y-2">
                  {holidays
                    .filter((h) => h.type === 'fixed')
                    .sort((a, b) => {
                      // Sort by month-day
                      const dateA = a.date.length === 5 ? a.date : a.date.substring(5);
                      const dateB = b.date.length === 5 ? b.date : b.date.substring(5);
                      return dateA.localeCompare(dateB);
                    })
                    .map((holiday) => (
                      <HolidayRow
                        key={holiday.id}
                        holiday={holiday}
                        onEdit={() => {
                          setEditingHoliday(holiday);
                          setShowHolidayForm(true);
                        }}
                        onDelete={() => handleDeleteHoliday(holiday.id)}
                      />
                    ))}
                </div>
              </div>

              {/* Decree Holidays */}
              {holidays.filter((h) => h.type === 'decree').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-amber-600" />
                    {language === 'fr' ? 'Jours Fériés par Décret' : 'Holidays by Decree'}
                  </h3>
                  <div className="space-y-2">
                    {holidays
                      .filter((h) => h.type === 'decree')
                      .sort((a, b) => a.date.localeCompare(b.date))
                      .map((holiday) => (
                        <HolidayRow
                          key={holiday.id}
                          holiday={holiday}
                          onEdit={() => {
                            setEditingHoliday(holiday);
                            setShowHolidayForm(true);
                          }}
                          onDelete={() => handleDeleteHoliday(holiday.id)}
                        />
                      ))}
                  </div>
                </div>
              )}

              {/* Special Holidays */}
              {holidays.filter((h) => h.type === 'special').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                    <PartyPopper className="h-4 w-4 text-purple-600" />
                    {language === 'fr' ? 'Événements Spéciaux' : 'Special Events'}
                  </h3>
                  <div className="space-y-2">
                    {holidays
                      .filter((h) => h.type === 'special')
                      .sort((a, b) => a.date.localeCompare(b.date))
                      .map((holiday) => (
                        <HolidayRow
                          key={holiday.id}
                          holiday={holiday}
                          onEdit={() => {
                            setEditingHoliday(holiday);
                            setShowHolidayForm(true);
                          }}
                          onDelete={() => handleDeleteHoliday(holiday.id)}
                        />
                      ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid gap-6 lg:grid-cols-2"
          >
            <SettingsSection
              title={language === 'fr' ? 'Paramètres Congés' : 'Leave Settings'}
              icon={Calendar}
              settings={leaveSettings}
              onSettingChange={handleSettingChange}
            />
            <SettingsSection
              title={language === 'fr' ? 'Notifications' : 'Notifications'}
              icon={Bell}
              settings={notificationSettings}
              onSettingChange={handleSettingChange}
            />
            <SettingsSection
              title={language === 'fr' ? 'Système' : 'System'}
              icon={Globe}
              settings={systemSettings}
              onSettingChange={handleSettingChange}
            />
            <SettingsSection
              title={language === 'fr' ? 'Sécurité' : 'Security'}
              icon={Lock}
              settings={securitySettings}
              onSettingChange={handleSettingChange}
            />
          </motion.div>
        )}

        {activeTab === 'actions' && (
          <motion.div
            key="actions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AdminActionCard
              icon={RefreshCw}
              title={language === 'fr' ? 'Réinitialiser Soldes' : 'Reset Balances'}
              description={language === 'fr' ? 'Réinitialiser les soldes de congés annuels' : 'Reset annual leave balances'}
              onClick={() => handleAdminAction('reset_balances')}
            />
            <AdminActionCard
              icon={Download}
              title={language === 'fr' ? 'Exporter Données' : 'Export Data'}
              description={language === 'fr' ? 'Télécharger toutes les données en CSV' : 'Download all data as CSV'}
              onClick={() => handleAdminAction('export_data')}
            />
            <AdminActionCard
              icon={Upload}
              title={language === 'fr' ? 'Importer Données' : 'Import Data'}
              description={language === 'fr' ? 'Importer des données depuis un fichier' : 'Import data from file'}
              onClick={() => handleAdminAction('import_data')}
            />
            <AdminActionCard
              icon={Database}
              title={language === 'fr' ? 'Vider Cache' : 'Clear Cache'}
              description={language === 'fr' ? 'Supprimer les données en cache' : 'Remove cached data'}
              variant="warning"
              onClick={() => handleAdminAction('clear_cache')}
            />
            <AdminActionCard
              icon={Users}
              title={language === 'fr' ? 'Synchroniser Utilisateurs' : 'Sync Users'}
              description={language === 'fr' ? 'Synchroniser avec le système RH' : 'Sync with HR system'}
              onClick={() => handleAdminAction('sync_users')}
            />
            <AdminActionCard
              icon={Server}
              title={language === 'fr' ? 'Sauvegarde' : 'Backup'}
              description={language === 'fr' ? 'Créer une sauvegarde complète' : 'Create full backup'}
              onClick={() => handleAdminAction('backup')}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Department Form Modal */}
      <AnimatePresence>
        {showDeptForm && (
          <DepartmentForm
            department={editingDept}
            onSave={handleSaveDept}
            onClose={() => {
              setShowDeptForm(false);
              setEditingDept(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Leave Class Form Modal */}
      <AnimatePresence>
        {showClassForm && (
          <LeaveClassForm
            leaveClass={editingClass}
            onSave={handleSaveClass}
            onClose={() => {
              setShowClassForm(false);
              setEditingClass(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Holiday Form Modal */}
      <AnimatePresence>
        {showHolidayForm && (
          <HolidayForm
            holiday={editingHoliday}
            onSave={handleSaveHoliday}
            onClose={() => {
              setShowHolidayForm(false);
              setEditingHoliday(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminPanel;
