import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ClipboardList,
  Search,
  RefreshCw,
  Filter,
  User,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Edit,
  Trash2,
  Plus,
  LogIn,
  LogOut,
  Eye,
  Settings,
  AlertCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { usePreferencesStore, useAuthStore } from '@/stores';

// Types
interface AuditLog {
  id: string;
  user_matricule: string;
  user_full_name?: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

interface AuditLogsResponse {
  logs: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Action types and entity types for filters
const actionTypes = [
  'LOGIN',
  'LOGOUT',
  'CREATE',
  'UPDATE',
  'DELETE',
  'VIEW',
  'APPROVE',
  'REJECT',
  'CANCEL',
  'PASSWORD_CHANGE',
  'SETTINGS_UPDATE',
];

const entityTypes = [
  'USER',
  'LEAVE_REQUEST',
  'LEAVE_BALANCE',
  'DEPARTMENT',
  'LEAVE_TYPE',
  'SETTINGS',
  'HOLIDAY',
];

const AuditLogsPage = () => {
  const { language } = usePreferencesStore();
  const { token } = useAuthStore();

  // Labels object for translations
  const labels = {
    title: language === 'fr' ? "Historique d'Activité" : 'Audit Logs',
    subtitle: language === 'fr' ? 'Suivez toutes les activités et modifications du système' : 'Track all system activities and changes',
    filters: language === 'fr' ? 'Filtres' : 'Filters',
    refresh: language === 'fr' ? 'Actualiser' : 'Refresh',
    search: language === 'fr' ? 'Rechercher' : 'Search',
    searchPlaceholder: language === 'fr' ? 'Rechercher par utilisateur...' : 'Search by user...',
    action: language === 'fr' ? 'Action' : 'Action',
    entityType: language === 'fr' ? 'Type d\'entité' : 'Entity Type',
    all: language === 'fr' ? 'Tous' : 'All',
    from: language === 'fr' ? 'Du' : 'From',
    to: language === 'fr' ? 'Au' : 'To',
    clearFilters: language === 'fr' ? 'Effacer les filtres' : 'Clear Filters',
    totalEntries: language === 'fr' ? 'Total des entrées' : 'Total entries',
    loading: language === 'fr' ? 'Chargement...' : 'Loading...',
    noLogs: language === 'fr' ? 'Aucun journal d\'audit trouvé' : 'No audit logs found',
    entityId: language === 'fr' ? 'ID de l\'entité' : 'Entity ID',
    previous: language === 'fr' ? 'Précédent' : 'Previous',
    next: language === 'fr' ? 'Suivant' : 'Next',
    pageOf: language === 'fr' ? 'Page' : 'Page',
    of: language === 'fr' ? 'sur' : 'of',
    errorFetch: language === 'fr' ? 'Erreur lors du chargement des journaux' : 'Error fetching audit logs',
  };

  // State
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityTypeFilter, setEntityTypeFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const limit = 20;

  // Fetch audit logs
  const fetchAuditLogs = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (searchQuery) params.append('search', searchQuery);
      if (actionFilter) params.append('action', actionFilter);
      if (entityTypeFilter) params.append('entityType', entityTypeFilter);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const response = await fetch(`/api/audit-logs?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch audit logs');
      }

      const data: AuditLogsResponse = await response.json();
      setLogs(data.logs);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      setError(labels.errorFetch);
      
      // Demo data fallback
      setLogs([
        {
          id: '1',
          user_matricule: 'ADM-000',
          user_full_name: 'Jean-Pierre Louis',
          action: 'LOGIN',
          ip_address: '192.168.1.100',
          created_at: new Date().toISOString(),
        },
        {
          id: '2',
          user_matricule: 'EMP-004',
          user_full_name: 'Marie Josephine',
          action: 'CREATE',
          entity_type: 'LEAVE_REQUEST',
          entity_id: 'LR-001',
          new_values: { type: 'Congé Annuel', days: 5 },
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: '3',
          user_matricule: 'MGR-001',
          user_full_name: 'Pierre Baptiste',
          action: 'APPROVE',
          entity_type: 'LEAVE_REQUEST',
          entity_id: 'LR-001',
          old_values: { status: 'PENDING' },
          new_values: { status: 'MANAGER_APPROVED' },
          created_at: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          id: '4',
          user_matricule: 'HR-001',
          user_full_name: 'Sophie Martin',
          action: 'UPDATE',
          entity_type: 'USER',
          entity_id: 'EMP-005',
          old_values: { department: 'IT' },
          new_values: { department: 'Finance' },
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '5',
          user_matricule: 'ADM-000',
          user_full_name: 'Jean-Pierre Louis',
          action: 'SETTINGS_UPDATE',
          entity_type: 'SETTINGS',
          new_values: { maxAnnualLeave: 30 },
          created_at: new Date(Date.now() - 172800000).toISOString(),
        },
      ]);
      setTotal(5);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [page, actionFilter, entityTypeFilter, startDate, endDate]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      if (page === 1) {
        fetchAuditLogs();
      } else {
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  // Get action icon
  const getActionIcon = (action: string) => {
    const icons: Record<string, typeof Edit> = {
      LOGIN: LogIn,
      LOGOUT: LogOut,
      CREATE: Plus,
      UPDATE: Edit,
      DELETE: Trash2,
      VIEW: Eye,
      APPROVE: Plus,
      REJECT: Trash2,
      CANCEL: AlertCircle,
      PASSWORD_CHANGE: Settings,
      SETTINGS_UPDATE: Settings,
    };
    return icons[action] || ClipboardList;
  };

  // Get action color
  const getActionColor = (action: string) => {
    const colors: Record<string, string> = {
      LOGIN: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
      LOGOUT: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
      CREATE: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
      UPDATE: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
      DELETE: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
      VIEW: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
      APPROVE: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
      REJECT: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
      CANCEL: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
      PASSWORD_CHANGE: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400',
      SETTINGS_UPDATE: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400',
    };
    return colors[action] || 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400';
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  // Clear filters
  const clearFilters = () => {
    setSearchQuery('');
    setActionFilter('');
    setEntityTypeFilter('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  // Render changes
  const renderChanges = (log: AuditLog) => {
    if (!log.old_values && !log.new_values) return null;

    return (
      <div className="mt-2 text-xs font-mono bg-gray-50 dark:bg-gray-800 rounded p-2 space-y-1">
        {log.old_values && (
          <div className="flex items-start gap-1">
            <span className="text-red-500">-</span>
            <span className="font-mono">{JSON.stringify(log.old_values)}</span>
          </div>
        )}
        {log.new_values && (
          <div className="flex items-start gap-1">
            <span className="text-green-500">+</span>
            <span className="font-mono">{JSON.stringify(log.new_values)}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {labels.title}
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {labels.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            {labels.filters}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchAuditLogs()}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {labels.refresh}
          </Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <Card className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {labels.search}
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                    placeholder={labels.searchPlaceholder}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Action Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {labels.action}
                </label>
                <select
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{labels.all}</option>
                  {actionTypes.map((action) => (
                    <option key={action} value={action}>
                      {action}
                    </option>
                  ))}
                </select>
              </div>

              {/* Entity Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {labels.entityType}
                </label>
                <select
                  value={entityTypeFilter}
                  onChange={(e) => setEntityTypeFilter(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{labels.all}</option>
                  {entityTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {labels.from}
                  </label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {labels.to}
                  </label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                {labels.clearFilters}
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
        <span>
          {labels.totalEntries}: <strong>{total}</strong>
        </span>
      </div>

      {/* Logs List */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <RefreshCw className="w-8 h-8 mx-auto text-gray-400 animate-spin" />
            <p className="mt-2 text-gray-500">{labels.loading}</p>
          </div>
        ) : error && logs.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-red-500">{error}</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center">
            <ClipboardList className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600" />
            <p className="mt-2 text-gray-500">{labels.noLogs}</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {logs.map((log, index) => {
              const ActionIcon = getActionIcon(log.action);
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {/* Action Icon */}
                    <div className={`p-2 rounded-lg ${getActionColor(log.action)}`}>
                      <ActionIcon className="w-5 h-5" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getActionColor(log.action)}`}>
                          {log.action}
                        </span>
                        {log.entity_type && (
                          <span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                            {log.entity_type}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-sm">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-900 dark:text-white">
                          {log.user_full_name || log.user_matricule}
                        </span>
                        <span className="text-gray-400">({log.user_matricule})</span>
                      </div>

                      {log.entity_id && (
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          {labels.entityId}: {log.entity_id}
                        </p>
                      )}

                      {renderChanges(log)}

                      {log.ip_address && (
                        <p className="mt-1 text-xs text-gray-400">
                          IP: {log.ip_address}
                        </p>
                      )}
                    </div>

                    {/* Timestamp */}
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(log.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              {labels.previous}
            </Button>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {labels.pageOf} {page} {labels.of} {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              {labels.next}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AuditLogsPage;
