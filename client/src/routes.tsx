import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from 'react-router-dom';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { 
  Dashboard, 
  LeaveRequestForm, 
  LoginPage, 
  UserManagement,
  MyLeaves,
  LeaveRequestDetail,
  Approvals,
  ApprovalReject,
  TeamView,
  TeamMemberDetail,
  HRAnalytics,
  ZeroLeaveReport,
  AdminPanel,
  HolidayManagement,
} from '@/pages';
import AuditLogsPage from '@/pages/admin/AuditLogsPage';
import { ChangePassword } from '@/pages/ChangePassword';
import { useAuthStore, canAccessRoute, UserRoleEnum, type UserRole } from '@/stores';
import { toast } from 'sonner';

// ============================================================================
// PROTECTED ROUTE WRAPPER
// ============================================================================

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Force password change redirect
  if (user?.mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  return <>{children}</>;
}

// ============================================================================
// PASSWORD CHANGE ROUTE GUARD
// Only accessible when mustChangePassword is true
// ============================================================================

function PasswordChangeRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If password already changed, redirect to dashboard
  if (!user?.mustChangePassword) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

// ============================================================================
// ROLE-BASED ROUTE GUARD
// ============================================================================

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  route?: string;
}

function RoleGuard({ children, allowedRoles, route }: RoleGuardProps) {
  const { user } = useAuthStore();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check by specific roles or by route permission
  const hasAccess = allowedRoles 
    ? allowedRoles.includes(user.role)
    : route 
      ? canAccessRoute(user.role, route)
      : true;

  if (!hasAccess) {
    toast.error('Accès refusé | Access Denied', {
      description: 'Vous n\'avez pas la permission d\'accéder à cette page.',
    });
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

// ============================================================================
// PUBLIC ROUTE WRAPPER (redirects if already logged in)
// ============================================================================

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

// ============================================================================
// ROUTER CONFIGURATION
// ============================================================================

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '/login',
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
  {
    path: '/change-password',
    element: (
      <PasswordChangeRoute>
        <ChangePassword />
      </PasswordChangeRoute>
    ),
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'requests/new',
        element: <LeaveRequestForm />,
      },
      // ========================================
      // MY LEAVES ROUTES (All authenticated users)
      // ========================================
      {
        path: 'my-leaves',
        element: <MyLeaves />,
      },
      {
        path: 'my-leaves/:id',
        element: <LeaveRequestDetail />,
      },
      // ========================================
      // APPROVALS ROUTES (Managers and above)
      // ========================================
      {
        path: 'approvals',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.MANAGER, UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN]}>
            <Approvals />
          </RoleGuard>
        ),
      },
      {
        path: 'approvals/:id',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.MANAGER, UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN]}>
            <LeaveRequestDetail />
          </RoleGuard>
        ),
      },
      {
        path: 'approvals/:id/reject',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.MANAGER, UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN]}>
            <ApprovalReject />
          </RoleGuard>
        ),
      },
      // ========================================
      // TEAM ROUTES (Managers and above)
      // ========================================
      {
        path: 'team',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.MANAGER, UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN]}>
            <TeamView />
          </RoleGuard>
        ),
      },
      {
        path: 'team/member/:memberId',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.MANAGER, UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN]}>
            <TeamMemberDetail />
          </RoleGuard>
        ),
      },
      // ========================================
      // HR ANALYTICS ROUTES (HR Admin and Super Admin)
      // ========================================
      {
        path: 'hr/analytics',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN]}>
            <HRAnalytics />
          </RoleGuard>
        ),
      },
      {
        path: 'hr/reports/zero-leave',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN]}>
            <ZeroLeaveReport />
          </RoleGuard>
        ),
      },
      {
        path: 'hr/reports/departments',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN]}>
            <HRAnalytics /> {/* Reuse analytics or create dedicated page */}
          </RoleGuard>
        ),
      },
      // ========================================
      // USER MANAGEMENT (HR Admin and Super Admin)
      // ========================================
      {
        path: 'users',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN]}>
            <UserManagement />
          </RoleGuard>
        ),
      },
      // ========================================
      // HOLIDAY MANAGEMENT (HR Admin and Super Admin)
      // ========================================
      {
        path: 'holidays',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.HR_ADMIN, UserRoleEnum.SUPER_ADMIN]}>
            <HolidayManagement />
          </RoleGuard>
        ),
      },
      // ========================================
      // ADMIN PANEL (Super Admin only)
      // ========================================
      {
        path: 'admin',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.SUPER_ADMIN]}>
            <AdminPanel />
          </RoleGuard>
        ),
      },
      {
        path: 'admin/audit-logs',
        element: (
          <RoleGuard allowedRoles={[UserRoleEnum.SUPER_ADMIN, UserRoleEnum.HR_ADMIN]}>
            <AuditLogsPage />
          </RoleGuard>
        ),
      },
      // Redirect settings to admin (settings are now in admin panel)
      {
        path: 'settings',
        element: <Navigate to="/admin" replace />,
      },
      // Legacy route redirect
      {
        path: 'leaves',
        element: <Navigate to="/my-leaves" replace />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);

// ============================================================================
// APP ROUTER COMPONENT
// ============================================================================

export function AppRouter() {
  return <RouterProvider router={router} />;
}

export default AppRouter;
