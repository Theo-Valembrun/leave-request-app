/**
 * Holiday Management Page
 * Allows HR Admin and Super Admin to manage public holidays
 * Les jours fériés ne sont pas décomptés des congés payés
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Flag,
  Repeat,
  FileText,
  PartyPopper,
  Info,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePreferencesStore } from '@/stores';
import { Button, Badge, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import type { Holiday } from '@/pages/AdminPanel';

// ============================================================================
// MOCK DATA - Haitian Public Holidays
// ============================================================================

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
    date: '02-28',
    type: 'fixed',
    description: 'Jour de Carnaval (date variable selon le calendrier)',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-004',
    name: 'Mercredi des Cendres',
    date: '03-01',
    type: 'fixed',
    description: 'Premier jour du Carême',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-005',
    name: 'Vendredi Saint',
    date: '04-14',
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
    date: '05-25',
    type: 'fixed',
    description: 'Ascension du Christ (date variable)',
    isRecurring: true,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'hol-009',
    name: 'Fête-Dieu / Corpus Christi',
    date: '06-08',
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
    type: holiday?.type || 'decree' as Holiday['type'],
    description: holiday?.description || '',
    isRecurring: holiday?.isRecurring ?? false,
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
              placeholder="ex: Jour de deuil national"
            />
          </div>

          {/* Type */}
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

          {/* Recurring checkbox */}
          {formData.type !== 'fixed' && (
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="holidayRecurring"
                checked={formData.isRecurring}
                onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <label htmlFor="holidayRecurring" className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Repeat className="h-4 w-4" />
                {language === 'fr' ? 'Récurrent chaque année' : 'Recurring yearly'}
              </label>
            </div>
          )}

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
  canDelete = true,
}: {
  holiday: Holiday;
  onEdit: () => void;
  onDelete: () => void;
  canDelete?: boolean;
}) {
  const { language } = usePreferencesStore();

  // Format display date
  const formatDate = (date: string, isRecurring: boolean) => {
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
              {formatDate(holiday.date, holiday.isRecurring)}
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
        {canDelete && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onDelete} 
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </motion.div>
  );
}

// ============================================================================
// HOLIDAY MANAGEMENT PAGE
// ============================================================================

export function HolidayManagement() {
  const { language } = usePreferencesStore();
  const [holidays, setHolidays] = useState(mockHolidays);
  const [showForm, setShowForm] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'fixed' | 'decree' | 'special'>('all');

  const handleSave = (data: Partial<Holiday>) => {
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
    setShowForm(false);
    setEditingHoliday(null);
  };

  const handleDelete = (id: string) => {
    if (confirm(language === 'fr' ? 'Êtes-vous sûr de vouloir supprimer ce jour férié ?' : 'Are you sure you want to delete this holiday?')) {
      setHolidays((prev) => prev.filter((h) => h.id !== id));
    }
  };

  // Stats
  const activeHolidays = holidays.filter((h) => h.isActive).length;
  const legalHolidays = holidays.filter((h) => h.type === 'fixed' && h.isActive).length;
  const decreeHolidays = holidays.filter((h) => h.type === 'decree' && h.isActive).length;
  const specialHolidays = holidays.filter((h) => h.type === 'special' && h.isActive).length;

  // Filter holidays
  const filteredHolidays = filterType === 'all' 
    ? holidays 
    : holidays.filter((h) => h.type === filterType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <CalendarDays className="h-7 w-7 text-red-600" />
            {language === 'fr' ? 'Gestion des Jours Fériés' : 'Holiday Management'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {language === 'fr' 
              ? 'Gérez les jours fériés légaux et les jours exceptionnels de l\'entreprise'
              : 'Manage legal holidays and special company holidays'}
          </p>
        </div>
        <Button
          variant="primary"
          className="gap-2"
          onClick={() => {
            setEditingHoliday(null);
            setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4" />
          {language === 'fr' ? 'Ajouter un Jour Férié' : 'Add Holiday'}
        </Button>
      </div>

      {/* Info banner */}
      <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-800 dark:text-blue-200">
                {language === 'fr' ? 'Information importante' : 'Important Information'}
              </p>
              <p className="text-blue-600 dark:text-blue-400 mt-1">
                {language === 'fr' 
                  ? 'Les jours fériés légaux ne sont pas décomptés des congés payés annuels. Les demandes de congé qui incluent des jours fériés seront automatiquement ajustées.'
                  : 'Public holidays are not counted against annual paid leave. Leave requests that include holidays will be automatically adjusted.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{activeHolidays}</p>
            <p className="text-sm text-slate-500">{language === 'fr' ? 'Total Actifs' : 'Active Total'}</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">{legalHolidays}</p>
            <p className="text-sm text-slate-500">{language === 'fr' ? 'Légaux' : 'Legal'}</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-amber-600">{decreeHolidays}</p>
            <p className="text-sm text-slate-500">{language === 'fr' ? 'Par Décret' : 'By Decree'}</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-purple-600">{specialHolidays}</p>
            <p className="text-sm text-slate-500">{language === 'fr' ? 'Spéciaux' : 'Special'}</p>
          </div>
        </Card>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 overflow-x-auto">
        {[
          { id: 'all' as const, label: language === 'fr' ? 'Tous' : 'All', count: holidays.length },
          { id: 'fixed' as const, label: language === 'fr' ? 'Légaux' : 'Legal', count: holidays.filter((h) => h.type === 'fixed').length },
          { id: 'decree' as const, label: language === 'fr' ? 'Décrets' : 'Decrees', count: holidays.filter((h) => h.type === 'decree').length },
          { id: 'special' as const, label: language === 'fr' ? 'Spéciaux' : 'Special', count: holidays.filter((h) => h.type === 'special').length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterType(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap',
              filterType === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            )}
          >
            {tab.label}
            <Badge variant="outline" className="text-xs">
              {tab.count}
            </Badge>
          </button>
        ))}
      </div>

      {/* Holiday List */}
      <div className="space-y-3">
        {filteredHolidays
          .sort((a, b) => {
            // Sort by date (month-day for recurring, full date for others)
            const dateA = a.isRecurring ? a.date : (a.date.length === 5 ? `2000-${a.date}` : a.date);
            const dateB = b.isRecurring ? b.date : (b.date.length === 5 ? `2000-${b.date}` : b.date);
            return dateA.localeCompare(dateB);
          })
          .map((holiday) => (
            <HolidayRow
              key={holiday.id}
              holiday={holiday}
              onEdit={() => {
                setEditingHoliday(holiday);
                setShowForm(true);
              }}
              onDelete={() => handleDelete(holiday.id)}
              canDelete={holiday.type !== 'fixed'} // Cannot delete legal holidays, only edit
            />
          ))}

        {filteredHolidays.length === 0 && (
          <Card className="p-8">
            <div className="text-center text-slate-500">
              <CalendarDays className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">
                {language === 'fr' ? 'Aucun jour férié trouvé' : 'No holidays found'}
              </p>
              <p className="text-sm mt-1">
                {language === 'fr' 
                  ? 'Ajoutez un nouveau jour férié ou changez le filtre'
                  : 'Add a new holiday or change the filter'}
              </p>
            </div>
          </Card>
        )}
      </div>

      {/* Warning for legal holidays */}
      {filterType === 'fixed' && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-amber-800 dark:text-amber-200">
              {language === 'fr' ? 'Jours Fériés Légaux' : 'Legal Holidays'}
            </p>
            <p className="text-amber-600 dark:text-amber-400">
              {language === 'fr' 
                ? 'Les jours fériés légaux sont récurrents chaque année. Vous pouvez les modifier mais pas les supprimer. Pour ajouter un jour férié ponctuel, utilisez le type "Décret" ou "Spécial".'
                : 'Legal holidays recur every year. You can edit them but not delete them. To add a one-time holiday, use the "Decree" or "Special" type.'}
            </p>
          </div>
        </div>
      )}

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <HolidayForm
            holiday={editingHoliday}
            onSave={handleSave}
            onClose={() => {
              setShowForm(false);
              setEditingHoliday(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default HolidayManagement;
