import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Calendar,
  CalendarDays,
  FilePlus,
  CheckSquare,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Globe,
  User,
  ChevronLeft,
  Users,
  UsersRound,
  Shield,
  BarChart3,
  Check,
  ClipboardList,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore, usePreferencesStore, useTranslation, hasPermission, UserRoleEnum, type UserRole } from '@/stores';
import { Button, Badge } from '@/components/ui';
import { NotificationsDropdown } from '@/components/NotificationsDropdown';

// ============================================================================
// NAVIGATION ITEMS WITH RBAC
// ============================================================================

interface NavItem {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  permission?: string;
  roles?: UserRole[];
  badge?: string;
}

const getNavItems = (t: ReturnType<typeof useTranslation>, role?: UserRole): NavItem[] => {
  const allItems: NavItem[] = [
    // Available to all authenticated users
    { to: '/dashboard', icon: LayoutDashboard, label: t.dashboard },
    { to: '/my-leaves', icon: Calendar, label: t.myLeaves },
    { to: '/requests/new', icon: FilePlus, label: t.newRequest },
    
    // Manager+ only - Approvals
    { 
      to: '/approvals', 
      icon: CheckSquare, 
      label: t.approvals,
      roles: ['MANAGER', 'HR_ADMIN', 'SUPER_ADMIN'],
    },
    
    // Manager+ only - My Team
    { 
      to: '/team', 
      icon: UsersRound, 
      label: t.myTeam,
      roles: ['MANAGER', 'HR_ADMIN', 'SUPER_ADMIN'],
    },
    
    // HR_ADMIN & SUPER_ADMIN only - Analytics
    { 
      to: '/hr/analytics', 
      icon: BarChart3, 
      label: t.analytics || 'Analytics',
      roles: ['HR_ADMIN', 'SUPER_ADMIN'],
    },
    
    // HR_ADMIN & SUPER_ADMIN only - User Management
    { 
      to: '/users', 
      icon: Users, 
      label: t.userManagement,
      roles: ['HR_ADMIN', 'SUPER_ADMIN'],
    },
    
    // HR_ADMIN & SUPER_ADMIN only - Holiday Management
    { 
      to: '/holidays', 
      icon: CalendarDays, 
      label: t.holidays || 'Jours Fériés',
      roles: ['HR_ADMIN', 'SUPER_ADMIN'],
    },
    
    // SUPER_ADMIN only - Admin (includes Settings)
    { 
      to: '/admin', 
      icon: Shield, 
      label: t.admin,
      roles: ['SUPER_ADMIN'],
    },
    
    // SUPER_ADMIN & HR_ADMIN - Audit Logs
    { 
      to: '/admin/audit-logs', 
      icon: ClipboardList, 
      label: t.auditLogs || 'Audit Logs',
      roles: ['HR_ADMIN', 'SUPER_ADMIN'],
    },
  ];

  // Filter items based on role
  return allItems.filter((item) => {
    if (!item.roles) return true; // No role restriction
    if (!role) return false;
    return item.roles.includes(role);
  });
};

// ============================================================================
// ROLE INDICATOR COMPONENT
// ============================================================================

function RoleIndicator({ role }: { role?: UserRole }) {
  const t = useTranslation();
  
  if (!role) return null;
  
  const roleColors: Record<UserRole, string> = {
    EMPLOYEE: 'bg-slate-500',
    MANAGER: 'bg-blue-500',
    HR_ADMIN: 'bg-amber-500',
    SUPER_ADMIN: 'bg-red-500',
  };
  
  const roleIcons: Record<UserRole, React.ReactNode> = {
    EMPLOYEE: <User className="h-3 w-3" />,
    MANAGER: <UsersRound className="h-3 w-3" />,
    HR_ADMIN: <Users className="h-3 w-3" />,
    SUPER_ADMIN: <Shield className="h-3 w-3" />,
  };

  return (
    <span className={cn(
      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-white',
      roleColors[role]
    )}>
      {roleIcons[role]}
      {t.roles[role]}
    </span>
  );
}

// ============================================================================
// SIDEBAR COMPONENT
// ============================================================================

function Sidebar() {
  const location = useLocation();
  const t = useTranslation();
  const { logout, user } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar } = usePreferencesStore();
  
  // Get role-filtered nav items
  const navItems = useMemo(() => getNavItems(t, user?.role), [t, user?.role]);

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarCollapsed ? 80 : 280 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className={cn(
        'fixed left-0 top-0 z-40 h-screen border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950',
        'flex flex-col'
      )}
    >
      {/* Logo Area */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-destructive shadow-lg">
            <span className="text-lg font-bold text-white">🇭🇹</span>
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden"
              >
                <h1 className="whitespace-nowrap font-semibold text-slate-900 dark:text-white">
                  Gestion Congés
                </h1>
                <p className="whitespace-nowrap text-xs text-slate-500">Techie Theo</p>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="hidden lg:flex"
        >
          <ChevronLeft
            className={cn(
              'h-4 w-4 transition-transform',
              sidebarCollapsed && 'rotate-180'
            )}
          />
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map(({ to, icon: Icon, label, badge }) => {
          const isActive = location.pathname === to || location.pathname.startsWith(to + '/');
          
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary/10 text-primary dark:bg-primary/20'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              )}
            >
              <Icon
                className={cn(
                  'h-5 w-5 flex-shrink-0 transition-colors',
                  isActive ? 'text-primary' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                )}
              />
              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="flex-1 overflow-hidden whitespace-nowrap"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
              {badge && !sidebarCollapsed && (
                <Badge variant="primary" className="ml-auto">
                  {badge}
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <div
          className={cn(
            'flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-900',
            sidebarCollapsed && 'justify-center'
          )}
        >
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60">
            <User className="h-5 w-5 text-white" />
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="flex-1 overflow-hidden"
              >
                <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                  {user?.firstName} {user?.lastName}
                </p>
                <RoleIndicator role={user?.role} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <button
          onClick={logout}
          className={cn(
            'mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950',
            sidebarCollapsed && 'justify-center'
          )}
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {t.logout}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}

// ============================================================================
// MOBILE SIDEBAR
// ============================================================================

function MobileSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const location = useLocation();
  const t = useTranslation();
  const { logout, user } = useAuthStore();
  
  // Get role-filtered nav items
  const navItems = useMemo(() => getNavItems(t, user?.role), [t, user?.role]);

  // Close on route change
  useEffect(() => {
    onClose();
  }, [location.pathname, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          />
          
          {/* Sidebar */}
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 z-50 h-screen w-[280px] border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 lg:hidden"
          >
            {/* Header */}
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-destructive shadow-lg">
                  <span className="text-lg font-bold text-white">🇭🇹</span>
                </div>
                <div>
                  <h1 className="font-semibold text-slate-900 dark:text-white">Gestion Congés</h1>
                  <p className="text-xs text-slate-500">Techie Theo</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map(({ to, icon: Icon, label }) => {
                const isActive = location.pathname === to;
                return (
                  <Link
                    key={to}
                    to={to}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </Link>
                );
              })}
            </nav>

            {/* User */}
            <div className="border-t border-slate-200 p-3 dark:border-slate-800">
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60">
                  <User className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <RoleIndicator role={user?.role} />
                </div>
              </div>
              <button
                onClick={logout}
                className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
              >
                <LogOut className="h-5 w-5" />
                {t.logout}
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// HEADER COMPONENT
// ============================================================================

function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { language, setLanguage, theme, setTheme } = usePreferencesStore();
  const t = useTranslation();

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/80 lg:px-6">
      {/* Left: Mobile menu */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onMenuClick} className="lg:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Language Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
          className="gap-2"
        >
          <Globe className="h-4 w-4" />
          <span className="font-medium">{language.toUpperCase()}</span>
        </Button>

        {/* Theme Toggle */}
        <Button variant="ghost" size="icon" onClick={toggleTheme}>
          {theme === 'dark' ? (
            <Sun className="h-5 w-5 text-amber-500" />
          ) : (
            <Moon className="h-5 w-5 text-slate-600" />
          )}
        </Button>

        {/* Notifications Dropdown */}
        <NotificationsDropdown />
      </div>
    </header>
  );
}

// ============================================================================
// DASHBOARD LAYOUT
// ============================================================================

export function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { sidebarCollapsed } = usePreferencesStore();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      <MobileSidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Main Content */}
      <div
        className={cn(
          'transition-all duration-200',
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-[280px]'
        )}
      >
        <Header onMenuClick={() => setMobileMenuOpen(true)} />
        
        <main className="p-4 lg:p-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
