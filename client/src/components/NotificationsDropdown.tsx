import { useState, useRef, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  Calendar,
  Trash2,
  CheckCheck,
  X,
  Users,
  Shield,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { usePreferencesStore, useAuthStore, UserRoleEnum, type UserRole } from '@/stores';
import { Button, Badge } from '@/components/ui';

// ============================================================================
// TYPES
// ============================================================================

export type NotificationType = 
  | 'request_submitted' 
  | 'request_approved' 
  | 'request_rejected'
  | 'action_required'
  | 'reminder'
  | 'hr_alert'
  | 'system_alert';

// Target audience for notifications
export type NotificationAudience = 
  | 'personal'        // Only the specific user (by userId)
  | 'all_employees'   // All authenticated users
  | 'managers'        // MANAGER, HR_ADMIN, SUPER_ADMIN
  | 'hr_only'         // HR_ADMIN, SUPER_ADMIN
  | 'super_admin';    // SUPER_ADMIN only

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
  // Role-based visibility
  audience: NotificationAudience;
  targetUserId?: string; // For personal notifications
  metadata?: {
    requestId?: string;
    employeeName?: string;
    leaveType?: string;
    dates?: string;
  };
}

// ============================================================================
// ROLE-BASED NOTIFICATION FILTER
// ============================================================================

function canSeeNotification(
  notification: Notification,
  userRole: UserRole | undefined,
  userId: string | undefined
): boolean {
  if (!userRole) return false;

  const { audience, targetUserId } = notification;

  switch (audience) {
    case 'personal':
      // Only the specific user can see this
      return targetUserId === userId;
    
    case 'all_employees':
      // Everyone can see
      return true;
    
    case 'managers':
      // MANAGER, HR_ADMIN, SUPER_ADMIN
      return [UserRoleEnum.MANAGER, UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN].includes(userRole);
    
    case 'hr_only':
      // HR_ADMIN, SUPER_ADMIN only
      return [UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN].includes(userRole);
    
    case 'super_admin':
      // Only SUPER_ADMIN
      return userRole === UserRoleEnum.SUPER_ADMIN;
    
    default:
      return false;
  }
}

// ============================================================================
// MOCK DATA - ROLE-BASED NOTIFICATIONS
// ============================================================================

// Simulated current user ID (would come from auth in real app)
const CURRENT_USER_ID = 'user-001';

const allNotifications: Notification[] = [
  // ========== PERSONAL NOTIFICATIONS (Employee sees their own) ==========
  {
    id: 'notif-personal-001',
    type: 'request_approved',
    title: 'Demande approuvée',
    message: 'Votre demande de congé du 20-24 Déc a été approuvée par votre manager',
    link: '/my-leaves/req-001',
    isRead: false,
    createdAt: '2026-01-06T10:00:00Z',
    audience: 'personal',
    targetUserId: CURRENT_USER_ID,
    metadata: {
      requestId: 'req-001',
      dates: '20-24 Déc 2025',
    },
  },
  {
    id: 'notif-personal-002',
    type: 'reminder',
    title: 'Rappel solde congés',
    message: 'Vous avez 15 jours de congé annuel à utiliser avant fin mars',
    isRead: true,
    createdAt: '2026-01-03T08:00:00Z',
    audience: 'personal',
    targetUserId: CURRENT_USER_ID,
  },
  {
    id: 'notif-personal-003',
    type: 'request_rejected',
    title: 'Demande refusée',
    message: 'Votre demande de congé pour le 15 Jan a été refusée. Motif: période critique du projet',
    link: '/my-leaves/req-003',
    isRead: true,
    createdAt: '2026-01-02T14:30:00Z',
    audience: 'personal',
    targetUserId: CURRENT_USER_ID,
    metadata: {
      requestId: 'req-003',
      dates: '15 Jan 2026',
    },
  },

  // ========== MANAGER NOTIFICATIONS (Manager+ only) ==========
  {
    id: 'notif-manager-001',
    type: 'action_required',
    title: 'Action requise',
    message: 'Jean Pierre a soumis une demande de congé annuel (5 jours)',
    link: '/approvals/req-team-001',
    isRead: false,
    createdAt: '2026-01-06T09:30:00Z',
    audience: 'managers',
    metadata: {
      requestId: 'req-team-001',
      employeeName: 'Jean Pierre',
      leaveType: 'ANNUAL',
      dates: '15-20 Fév 2026',
    },
  },
  {
    id: 'notif-manager-002',
    type: 'action_required',
    title: 'Action requise',
    message: 'Anne Joseph a soumis une demande de congé maladie (3 jours)',
    link: '/approvals/req-team-002',
    isRead: false,
    createdAt: '2026-01-05T14:00:00Z',
    audience: 'managers',
    metadata: {
      requestId: 'req-team-002',
      employeeName: 'Anne Joseph',
      leaveType: 'SICK',
      dates: '10-12 Jan 2026',
    },
  },
  {
    id: 'notif-manager-003',
    type: 'reminder',
    title: 'Rappel équipe',
    message: '3 membres de votre équipe ont des demandes en attente depuis plus de 48h',
    link: '/approvals',
    isRead: true,
    createdAt: '2026-01-04T09:00:00Z',
    audience: 'managers',
  },

  // ========== HR NOTIFICATIONS (HR Admin+ only) ==========
  {
    id: 'notif-hr-001',
    type: 'hr_alert',
    title: 'Alerte conformité',
    message: '5 employés ont moins de 3 jours de congé restants - Action recommandée',
    link: '/hr/reports/zero-leave',
    isRead: false,
    createdAt: '2026-01-06T08:00:00Z',
    audience: 'hr_only',
  },
  {
    id: 'notif-hr-002',
    type: 'action_required',
    title: 'Validation HR requise',
    message: 'Demande de congé maternité de Sophie Laurent en attente de validation HR',
    link: '/approvals/req-hr-001',
    isRead: false,
    createdAt: '2026-01-05T16:00:00Z',
    audience: 'hr_only',
    metadata: {
      requestId: 'req-hr-001',
      employeeName: 'Sophie Laurent',
      leaveType: 'MATERNITY',
      dates: '1 Mars - 30 Mai 2026',
    },
  },
  {
    id: 'notif-hr-003',
    type: 'reminder',
    title: 'Rapport mensuel',
    message: 'Le rapport de congés de décembre est prêt à être exporté',
    link: '/hr/analytics',
    isRead: true,
    createdAt: '2026-01-02T07:00:00Z',
    audience: 'hr_only',
  },

  // ========== SUPER ADMIN NOTIFICATIONS ==========
  {
    id: 'notif-admin-001',
    type: 'system_alert',
    title: 'Alerte système',
    message: 'Mise à jour des soldes de congés annuels effectuée pour 150 employés',
    link: '/admin',
    isRead: false,
    createdAt: '2026-01-06T06:00:00Z',
    audience: 'super_admin',
  },
  {
    id: 'notif-admin-002',
    type: 'system_alert',
    title: 'Nouvel utilisateur',
    message: 'Un compte HR Admin a été créé pour Marc Duval',
    link: '/users',
    isRead: true,
    createdAt: '2026-01-04T11:00:00Z',
    audience: 'super_admin',
  },

  // ========== ALL EMPLOYEES NOTIFICATIONS (Everyone) ==========
  {
    id: 'notif-all-001',
    type: 'reminder',
    title: 'Information importante',
    message: 'Les bureaux seront fermés le 7 janvier pour la Fête de l\'Indépendance',
    isRead: true,
    createdAt: '2026-01-05T12:00:00Z',
    audience: 'all_employees',
  },
];

// ============================================================================
// NOTIFICATION ICON BY TYPE
// ============================================================================

function NotificationIcon({ type }: { type: NotificationType }) {
  const config: Record<NotificationType, { icon: React.ReactNode; bgColor: string }> = {
    request_submitted: {
      icon: <Calendar className="h-4 w-4" />,
      bgColor: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30',
    },
    request_approved: {
      icon: <CheckCircle2 className="h-4 w-4" />,
      bgColor: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30',
    },
    request_rejected: {
      icon: <XCircle className="h-4 w-4" />,
      bgColor: 'bg-red-100 text-red-600 dark:bg-red-900/30',
    },
    action_required: {
      icon: <Clock className="h-4 w-4" />,
      bgColor: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30',
    },
    reminder: {
      icon: <Bell className="h-4 w-4" />,
      bgColor: 'bg-slate-100 text-slate-600 dark:bg-slate-800',
    },
    hr_alert: {
      icon: <AlertTriangle className="h-4 w-4" />,
      bgColor: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30',
    },
    system_alert: {
      icon: <Shield className="h-4 w-4" />,
      bgColor: 'bg-rose-100 text-rose-600 dark:bg-rose-900/30',
    },
  };

  const { icon, bgColor } = config[type];

  return (
    <div className={cn('flex h-10 w-10 items-center justify-center rounded-full', bgColor)}>
      {icon}
    </div>
  );
}

// ============================================================================
// NOTIFICATION ITEM
// ============================================================================

function NotificationItem({ 
  notification, 
  onMarkRead, 
  onClose 
}: { 
  notification: Notification;
  onMarkRead: (id: string) => void;
  onClose: () => void;
}) {
  const { language } = usePreferencesStore();

  const content = (
    <div
      className={cn(
        'flex gap-3 p-3 transition-colors',
        notification.isRead 
          ? 'bg-white dark:bg-slate-900' 
          : 'bg-primary/5 dark:bg-primary/10',
        notification.link && 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800'
      )}
      onClick={() => {
        if (!notification.isRead) {
          onMarkRead(notification.id);
        }
      }}
    >
      <NotificationIcon type={notification.type} />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={cn(
            'text-sm',
            notification.isRead 
              ? 'text-slate-600 dark:text-slate-400' 
              : 'font-medium text-slate-900 dark:text-white'
          )}>
            {notification.title}
          </p>
          {!notification.isRead && (
            <span className="h-2 w-2 flex-shrink-0 rounded-full bg-primary" />
          )}
        </div>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
          {notification.message}
        </p>
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
          {formatDate(notification.createdAt, language)}
        </p>
      </div>
    </div>
  );

  if (notification.link) {
    return (
      <Link to={notification.link} onClick={onClose}>
        {content}
      </Link>
    );
  }

  return content;
}

// ============================================================================
// NOTIFICATIONS DROPDOWN
// ============================================================================

export function NotificationsDropdown() {
  const { language } = usePreferencesStore();
  const { user } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(allNotifications);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter notifications based on user's role
  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) =>
      canSeeNotification(notification, user?.role, user?.id || CURRENT_USER_ID)
    );
  }, [notifications, user?.role, user?.id]);

  const unreadCount = filteredNotifications.filter((n) => !n.isRead).length;

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllAsRead = () => {
    // Only mark filtered notifications as read
    const filteredIds = new Set(filteredNotifications.map((n) => n.id));
    setNotifications((prev) =>
      prev.map((n) => (filteredIds.has(n.id) ? { ...n, isRead: true } : n))
    );
  };

  const clearAll = () => {
    // Only clear filtered notifications (keep ones user can't see)
    const filteredIds = new Set(filteredNotifications.map((n) => n.id));
    setNotifications((prev) => prev.filter((n) => !filteredIds.has(n.id)));
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900 sm:w-96"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {language === 'fr' ? 'Notifications' : 'Notifications'}
                </h3>
                {unreadCount > 0 && (
                  <Badge variant="primary" className="text-xs">
                    {unreadCount} {language === 'fr' ? 'nouveau(x)' : 'new'}
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Notifications List */}
            <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {filteredNotifications.length === 0 ? (
                <div className="py-12 text-center">
                  <Bell className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {language === 'fr' ? 'Aucune notification' : 'No notifications'}
                  </p>
                </div>
              ) : (
                filteredNotifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkRead={markAsRead}
                    onClose={() => setIsOpen(false)}
                  />
                ))
              )}
            </div>

            {/* Footer */}
            {filteredNotifications.length > 0 && (
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2 dark:border-slate-700">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                  className="gap-1 text-xs"
                >
                  <CheckCheck className="h-3 w-3" />
                  {language === 'fr' ? 'Tout marquer lu' : 'Mark all read'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAll}
                  className="gap-1 text-xs text-red-600 hover:text-red-700 dark:text-red-400"
                >
                  <Trash2 className="h-3 w-3" />
                  {language === 'fr' ? 'Effacer tout' : 'Clear all'}
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NotificationsDropdown;
