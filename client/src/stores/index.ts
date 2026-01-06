import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ============================================================================
// TYPES & CONSTANTS
// ============================================================================

export type UserRole = 'EMPLOYEE' | 'MANAGER' | 'HR_ADMIN' | 'SUPER_ADMIN';

// Enum-like constant for use in code (type-safe string values)
export const UserRoleEnum = {
  EMPLOYEE: 'EMPLOYEE' as UserRole,
  MANAGER: 'MANAGER' as UserRole,
  HR_ADMIN: 'HR_ADMIN' as UserRole,
  SUPER_ADMIN: 'SUPER_ADMIN' as UserRole,
} as const;

interface User {
  id: string;
  matricule: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  department: string;
  departmentId: string;
  hireDate: string;
  avatarUrl?: string;
  managerId?: string;
  managerName?: string;
  reportsToId?: string;
  isActive: boolean;
  mustChangePassword?: boolean;
}

// ============================================================================
// RBAC PERMISSIONS HELPER
// ============================================================================

export const PERMISSIONS = {
  // View permissions
  VIEW_OWN_REQUESTS: ['EMPLOYEE', 'MANAGER', 'HR_ADMIN', 'SUPER_ADMIN'],
  VIEW_TEAM_REQUESTS: ['MANAGER', 'HR_ADMIN', 'SUPER_ADMIN'],
  VIEW_ALL_REQUESTS: ['HR_ADMIN', 'SUPER_ADMIN'],
  
  // Action permissions  
  SUBMIT_REQUEST: ['EMPLOYEE', 'MANAGER', 'HR_ADMIN', 'SUPER_ADMIN'],
  APPROVE_AS_MANAGER: ['MANAGER', 'HR_ADMIN', 'SUPER_ADMIN'],
  APPROVE_AS_HR: ['HR_ADMIN', 'SUPER_ADMIN'],
  
  // User management
  VIEW_USERS: ['HR_ADMIN', 'SUPER_ADMIN'],
  CREATE_USER: ['HR_ADMIN', 'SUPER_ADMIN'],
  EDIT_USER: ['HR_ADMIN', 'SUPER_ADMIN'],
  DEACTIVATE_USER: ['HR_ADMIN', 'SUPER_ADMIN'],
  
  // System
  VIEW_SETTINGS: ['HR_ADMIN', 'SUPER_ADMIN'],
  SYSTEM_ADMIN: ['SUPER_ADMIN'],
  FORCE_OVERRIDE: ['SUPER_ADMIN'],
} as const;

export function hasPermission(role: UserRole | undefined, permission: keyof typeof PERMISSIONS): boolean {
  if (!role) return false;
  return (PERMISSIONS[permission] as readonly string[]).includes(role);
}

export function canAccessRoute(role: UserRole | undefined, route: string): boolean {
  if (!role) return false;
  
  const routePermissions: Record<string, (keyof typeof PERMISSIONS)[]> = {
    '/dashboard': ['VIEW_OWN_REQUESTS'],
    '/leaves': ['VIEW_OWN_REQUESTS'],
    '/requests/new': ['SUBMIT_REQUEST'],
    '/approvals': ['APPROVE_AS_MANAGER'],
    '/team': ['VIEW_TEAM_REQUESTS'],
    '/users': ['VIEW_USERS'],
    '/settings': ['VIEW_SETTINGS'],
    '/admin': ['SYSTEM_ADMIN'],
  };

  const requiredPermissions = routePermissions[route];
  if (!requiredPermissions) return true; // Allow unknown routes
  
  return requiredPermissions.some(perm => hasPermission(role, perm));
}

// ============================================================================
// AUTH STORE
// Production-ready authentication with API integration
// ============================================================================

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (identifier: string, password: string) => Promise<{ mustChangePassword: boolean }>;
  logout: () => void;
  setUser: (user: User) => void;
  clearError: () => void;
  updateMustChangePassword: (value: boolean) => void;
}

// API base URL - configure via environment variable
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// ============================================================================
// DEMO MODE - Works without backend for portfolio demonstration
// ============================================================================
const DEMO_USERS: Record<string, { 
  password: string; 
  user: Omit<User, 'mustChangePassword'> & { mustChangePassword: boolean } 
}> = {
  'ADM-000': {
    password: 'password123',
    user: {
      id: 'usr-adm-000',
      matricule: 'ADM-000',
      email: 'admin@techietheo.ht',
      firstName: 'Admin',
      lastName: 'Root',
      role: 'SUPER_ADMIN',
      department: 'Administration',
      departmentId: 'dept-adm-001',
      hireDate: '2020-01-01',
      isActive: true,
      mustChangePassword: false,
    },
  },
  'admin@techietheo.ht': {
    password: 'password123',
    user: {
      id: 'usr-adm-000',
      matricule: 'ADM-000',
      email: 'admin@techietheo.ht',
      firstName: 'Admin',
      lastName: 'Root',
      role: 'SUPER_ADMIN',
      department: 'Administration',
      departmentId: 'dept-adm-001',
      hireDate: '2020-01-01',
      isActive: true,
      mustChangePassword: false,
    },
  },
  'HR-001': {
    password: 'password123',
    user: {
      id: 'usr-hr-001',
      matricule: 'HR-001',
      email: 'sarah.hr@techietheo.ht',
      firstName: 'Sarah',
      lastName: 'Cadet',
      role: 'HR_ADMIN',
      department: 'Human Resources',
      departmentId: 'dept-hr-001',
      hireDate: '2021-03-15',
      isActive: true,
      mustChangePassword: false,
    },
  },
  'sarah.hr@techietheo.ht': {
    password: 'password123',
    user: {
      id: 'usr-hr-001',
      matricule: 'HR-001',
      email: 'sarah.hr@techietheo.ht',
      firstName: 'Sarah',
      lastName: 'Cadet',
      role: 'HR_ADMIN',
      department: 'Human Resources',
      departmentId: 'dept-hr-001',
      hireDate: '2021-03-15',
      isActive: true,
      mustChangePassword: false,
    },
  },
  'MGR-001': {
    password: 'password123',
    user: {
      id: 'usr-mgr-001',
      matricule: 'MGR-001',
      email: 'paul.manager@techietheo.ht',
      firstName: 'Paul',
      lastName: 'Saint-Fleur',
      role: 'MANAGER',
      department: 'Information Technology',
      departmentId: 'dept-it-001',
      hireDate: '2019-06-01',
      isActive: true,
      mustChangePassword: false,
    },
  },
  'paul.manager@techietheo.ht': {
    password: 'password123',
    user: {
      id: 'usr-mgr-001',
      matricule: 'MGR-001',
      email: 'paul.manager@techietheo.ht',
      firstName: 'Paul',
      lastName: 'Saint-Fleur',
      role: 'MANAGER',
      department: 'Information Technology',
      departmentId: 'dept-it-001',
      hireDate: '2019-06-01',
      isActive: true,
      mustChangePassword: false,
    },
  },
  'EMP-004': {
    password: 'password123',
    user: {
      id: 'usr-emp-004',
      matricule: 'EMP-004',
      email: 'jean.user@techietheo.ht',
      firstName: 'Jean',
      lastName: 'Baptiste',
      role: 'EMPLOYEE',
      department: 'Information Technology',
      departmentId: 'dept-it-001',
      hireDate: '2024-01-15',
      managerId: 'usr-mgr-001',
      reportsToId: 'usr-mgr-001',
      managerName: 'Paul Saint-Fleur',
      isActive: true,
      mustChangePassword: false,
    },
  },
  'jean.user@techietheo.ht': {
    password: 'password123',
    user: {
      id: 'usr-emp-004',
      matricule: 'EMP-004',
      email: 'jean.user@techietheo.ht',
      firstName: 'Jean',
      lastName: 'Baptiste',
      role: 'EMPLOYEE',
      department: 'Information Technology',
      departmentId: 'dept-it-001',
      hireDate: '2024-01-15',
      managerId: 'usr-mgr-001',
      reportsToId: 'usr-mgr-001',
      managerName: 'Paul Saint-Fleur',
      isActive: true,
      mustChangePassword: false,
    },
  },
};

/**
 * Attempt demo login when backend is unavailable
 */
function tryDemoLogin(identifier: string, password: string): { success: boolean; user?: User; token?: string } {
  const normalizedId = identifier.trim().toUpperCase();
  const normalizedEmail = identifier.trim().toLowerCase();
  
  // Try matricule first, then email
  const demoEntry = DEMO_USERS[normalizedId] || DEMO_USERS[normalizedEmail];
  
  if (demoEntry && demoEntry.password === password) {
    return {
      success: true,
      user: demoEntry.user,
      token: `demo-token-${demoEntry.user.id}-${Date.now()}`,
    };
  }
  
  return { success: false };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      
      login: async (identifier: string, password: string) => {
        set({ isLoading: true, error: null });
        
        // Generic error message for security (don't reveal if user exists)
        const genericError = 'Identifiants incorrects / Invalid credentials';
        
        try {
          const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ identifier, password }),
          });
          
          // Handle non-JSON responses (server not running, etc.)
          let result;
          try {
            result = await response.json();
          } catch {
            // Backend not available - try demo mode
            const demoResult = tryDemoLogin(identifier, password);
            if (demoResult.success && demoResult.user) {
              set({
                user: demoResult.user,
                token: demoResult.token || null,
                isAuthenticated: true,
                isLoading: false,
                error: null,
              });
              return { mustChangePassword: false };
            }
            set({ isLoading: false, error: genericError });
            throw new Error(genericError);
          }
          
          if (!response.ok || !result.success) {
            // Always show generic error for security
            set({ isLoading: false, error: genericError });
            throw new Error(genericError);
          }
          
          const { token, user, mustChangePassword } = result.data;
          
          // Store token in localStorage for API calls
          localStorage.setItem('token', token);
          
          set({
            user: {
              id: user.id,
              matricule: user.matricule,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              role: user.role as UserRole,
              department: user.departmentName,
              departmentId: user.departmentId,
              hireDate: user.hireDate || '',
              managerId: user.reportsToId,
              reportsToId: user.reportsToId,
              isActive: true,
              mustChangePassword,
            },
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          
          return { mustChangePassword };
          
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
      
      logout: async () => {
        const { token } = get();
        
        try {
          // Call logout API to create audit log
          if (token) {
            await fetch(`${API_BASE_URL}/auth/logout`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
              },
            });
          }
        } catch (error) {
          // Continue with logout even if API call fails
          console.error('Logout API call failed:', error);
        }
        
        // Clear local storage
        localStorage.removeItem('token');
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },
      
      setUser: (user) => set({ user }),
      
      clearError: () => set({ error: null }),
      
      updateMustChangePassword: (value: boolean) => {
        set((state) => ({
          user: state.user ? { ...state.user, mustChangePassword: value } : null,
        }));
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// ============================================================================
// USER MANAGEMENT STORE (HR & Admin only)
// ============================================================================

interface ManagedUser extends User {
  createdAt: string;
  updatedAt: string;
}

interface Department {
  id: string;
  name: string;
  code: string;
}

interface UserManagementState {
  users: ManagedUser[];
  departments: Department[];
  isLoading: boolean;
  error: string | null;
  fetchUsers: () => Promise<void>;
  createUser: (userData: Omit<ManagedUser, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateUser: (id: string, userData: Partial<ManagedUser>) => Promise<void>;
  deactivateUser: (id: string) => Promise<void>;
  assignManager: (userId: string, managerId: string) => Promise<void>;
}

// Empty initial state - data will be fetched from API
const initialDepartments: Department[] = [];

export const useUserManagementStore = create<UserManagementState>()((set, get) => ({
  users: [],
  departments: initialDepartments,
  isLoading: false,
  error: null,
  
  fetchUsers: async () => {
    const { user, token } = useAuthStore.getState();
    if (!hasPermission(user?.role, 'VIEW_USERS')) {
      set({ error: 'Accès non autorisé / Unauthorized access' });
      return;
    }
    
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      
      const result = await response.json();
      set({ 
        users: result.data || [], 
        isLoading: false 
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      set({ 
        error: 'Erreur lors du chargement / Error loading users',
        isLoading: false 
      });
    }
  },
  
  createUser: async (userData) => {
    const { user, token } = useAuthStore.getState();
    if (!hasPermission(user?.role, 'CREATE_USER')) {
      set({ error: 'Accès non autorisé / Unauthorized access' });
      throw new Error('403 Forbidden');
    }
    
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(userData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create user');
      }
      
      const result = await response.json();
      const newUser: ManagedUser = {
        ...result.data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      set((state) => ({
        users: [...state.users, newUser],
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error creating user:', error);
      set({ 
        error: 'Erreur lors de la création / Error creating user',
        isLoading: false 
      });
      throw error;
    }
  },
  
  updateUser: async (id, userData) => {
    const { user, token } = useAuthStore.getState();
    if (!hasPermission(user?.role, 'EDIT_USER')) {
      set({ error: 'Accès non autorisé / Unauthorized access' });
      throw new Error('403 Forbidden');
    }
    
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(userData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update user');
      }
      
      set((state) => ({
        users: state.users.map((u) =>
          u.id === id ? { ...u, ...userData, updatedAt: new Date().toISOString() } : u
        ),
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error updating user:', error);
      set({ 
        error: 'Erreur lors de la mise à jour / Error updating user',
        isLoading: false 
      });
      throw error;
    }
  },
  
  deactivateUser: async (id) => {
    const { user, token } = useAuthStore.getState();
    if (!hasPermission(user?.role, 'DEACTIVATE_USER')) {
      set({ error: 'Accès non autorisé / Unauthorized access' });
      throw new Error('403 Forbidden');
    }
    
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`${API_BASE_URL}/users/${id}/deactivate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to deactivate user');
      }
      
      set((state) => ({
        users: state.users.map((u) =>
          u.id === id ? { ...u, isActive: false, updatedAt: new Date().toISOString() } : u
        ),
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error deactivating user:', error);
      set({ 
        error: 'Erreur lors de la désactivation / Error deactivating user',
        isLoading: false 
      });
      throw error;
    }
  },
  
  assignManager: async (userId, managerId) => {
    const { user, token } = useAuthStore.getState();
    if (!hasPermission(user?.role, 'EDIT_USER')) {
      throw new Error('403 Forbidden');
    }
    
    set({ isLoading: true });
    
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}/assign-manager`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ managerId }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to assign manager');
      }
      
      const manager = get().users.find((u) => u.id === managerId);
      
      set((state) => ({
        users: state.users.map((u) =>
          u.id === userId
            ? { ...u, managerId, managerName: manager ? `${manager.firstName} ${manager.lastName}` : undefined }
            : u
        ),
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error assigning manager:', error);
      set({ isLoading: false });
      throw error;
    }
  },
}));

// ============================================================================
// PREFERENCES STORE
// ============================================================================

type Language = 'fr' | 'en';
type Theme = 'light' | 'dark' | 'system';

interface PreferencesState {
  language: Language;
  theme: Theme;
  sidebarCollapsed: boolean;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      language: 'fr',
      theme: 'light',
      sidebarCollapsed: false,
      
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
    }),
    {
      name: 'preferences-storage',
    }
  )
);

// ============================================================================
// LEAVE STORE
// ============================================================================

interface LeaveBalance {
  type: 'ANNUAL' | 'SICK' | 'MATERNITY' | 'PATERNITY' | 'BEREAVEMENT';
  entitled: number;
  used: number;
  pending: number;
}

interface LeaveRequest {
  id: string;
  type: 'ANNUAL' | 'SICK' | 'MATERNITY' | 'PATERNITY' | 'BEREAVEMENT';
  startDate: string;
  endDate: string;
  totalDays: number;
  status: 'DRAFT' | 'PENDING_MANAGER' | 'PENDING_HR' | 'APPROVED' | 'REJECTED_MANAGER' | 'REJECTED_HR' | 'CANCELLED';
  reason?: string;
  createdAt: string;
}

interface LeaveState {
  balances: LeaveBalance[];
  requests: LeaveRequest[];
  isLoading: boolean;
  fetchBalances: () => Promise<void>;
  fetchRequests: () => Promise<void>;
  createRequest: (data: Omit<LeaveRequest, 'id' | 'status' | 'createdAt'>) => Promise<void>;
}

// Mock data
const mockBalances: LeaveBalance[] = [
  { type: 'ANNUAL', entitled: 18, used: 3, pending: 2 },
  { type: 'SICK', entitled: 15, used: 2, pending: 0 },
  { type: 'MATERNITY', entitled: 84, used: 0, pending: 0 },
  { type: 'PATERNITY', entitled: 5, used: 0, pending: 0 },
  { type: 'BEREAVEMENT', entitled: 5, used: 0, pending: 0 },
];

const mockRequests: LeaveRequest[] = [
  {
    id: 'req-001',
    type: 'ANNUAL',
    startDate: '2026-02-10',
    endDate: '2026-02-12',
    totalDays: 3,
    status: 'APPROVED',
    reason: 'Vacances familiales',
    createdAt: '2026-01-28T10:00:00Z',
  },
  {
    id: 'req-002',
    type: 'SICK',
    startDate: '2026-01-20',
    endDate: '2026-01-21',
    totalDays: 2,
    status: 'APPROVED',
    createdAt: '2026-01-20T08:00:00Z',
  },
  {
    id: 'req-003',
    type: 'ANNUAL',
    startDate: '2026-03-15',
    endDate: '2026-03-16',
    totalDays: 2,
    status: 'PENDING_MANAGER',
    reason: 'Événement personnel',
    createdAt: '2026-03-01T09:00:00Z',
  },
];

export const useLeaveStore = create<LeaveState>()((set) => ({
  balances: mockBalances,
  requests: mockRequests,
  isLoading: false,
  
  fetchBalances: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 500));
    set({ balances: mockBalances, isLoading: false });
  },
  
  fetchRequests: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 500));
    set({ requests: mockRequests, isLoading: false });
  },
  
  createRequest: async (data) => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 800));
    const newRequest: LeaveRequest = {
      ...data,
      id: `req-${Date.now()}`,
      status: 'PENDING_MANAGER',
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      requests: [newRequest, ...state.requests],
      isLoading: false,
    }));
  },
}));

// ============================================================================
// TRANSLATIONS HELPER
// ============================================================================

export const translations = {
  fr: {
    // Navigation
    dashboard: 'Tableau de Bord',
    myLeaves: 'Mes Congés',
    newRequest: 'Nouvelle Demande',
    approvals: 'Approbations',
    myTeam: 'Mon Équipe',
    analytics: 'Analytique RH',
    userManagement: 'Gestion Utilisateurs',
    holidays: 'Jours Fériés',
    settings: 'Paramètres',
    admin: 'Administration',
    auditLogs: 'Historique d\'Activité',
    logout: 'Déconnexion',
    
    // Leave Types
    leaveTypes: {
      ANNUAL: 'Congé Annuel',
      SICK: 'Congé Maladie',
      MATERNITY: 'Congé Maternité',
      PATERNITY: 'Congé Paternité',
      BEREAVEMENT: 'Congé de Deuil',
    },
    
    // Roles
    roles: {
      EMPLOYEE: 'Employé',
      MANAGER: 'Manager',
      HR_ADMIN: 'Admin RH',
      SUPER_ADMIN: 'Super Admin',
    },
    
    // Status
    status: 'Statut',
    statusLabels: {
      DRAFT: 'Brouillon',
      PENDING_MANAGER: 'En attente Manager',
      PENDING_HR: 'En attente RH',
      APPROVED: 'Approuvé',
      REJECTED_MANAGER: 'Rejeté par Manager',
      REJECTED_HR: 'Rejeté par RH',
      CANCELLED: 'Annulé',
    },
    
    // Common
    days: 'jours',
    available: 'Disponible',
    used: 'Utilisé',
    pending: 'En attente',
    submit: 'Soumettre',
    cancel: 'Annuler',
    save: 'Enregistrer',
    edit: 'Modifier',
    delete: 'Supprimer',
    deactivate: 'Désactiver',
    activate: 'Activer',
    active: 'Actif',
    inactive: 'Inactif',
    actions: 'Actions',
    search: 'Rechercher',
    filter: 'Filtrer',
    export: 'Exporter',
    
    // Form
    startDate: 'Date de Début',
    endDate: 'Date de Fin',
    reason: 'Motif',
    leaveType: 'Type de Congé',
    
    // User Management
    addUser: 'Ajouter Utilisateur',
    editUser: 'Modifier Utilisateur',
    firstName: 'Prénom',
    lastName: 'Nom',
    email: 'Email',
    role: 'Rôle',
    department: 'Département',
    manager: 'Manager',
    assignManager: 'Assigner Manager',
    hireDate: 'Date d\'embauche',
    sector: 'Secteur',
    public: 'Public',
    private: 'Privé',
    allUsers: 'Tous les utilisateurs',
    activeUsers: 'Utilisateurs actifs',
    inactiveUsers: 'Utilisateurs inactifs',
    noUsersFound: 'Aucun utilisateur trouvé',
    userCreated: 'Utilisateur créé avec succès',
    userUpdated: 'Utilisateur mis à jour',
    userDeactivated: 'Utilisateur désactivé',
    confirmDeactivate: 'Êtes-vous sûr de vouloir désactiver cet utilisateur ?',
    
    // Validation
    required: 'Ce champ est requis',
    maxDaysExceeded: 'Le congé annuel ne peut pas dépasser 15 jours',
    insufficientBalance: 'Solde insuffisant',
    invalidDateRange: 'La date de fin doit être après la date de début',
    invalidEmail: 'Adresse email invalide',
    unauthorized: 'Accès non autorisé',
    forbidden: 'Action interdite',
    
    // Dashboard
    welcome: 'Bienvenue',
    leaveBalance: 'Solde de Congés',
    recentActivity: 'Activité Récente',
    quickActions: 'Actions Rapides',
    pendingRequests: 'Demandes en attente',
    upcomingLeaves: 'Congés à venir',
    teamRequests: 'Demandes de l\'équipe',
    allRequests: 'Toutes les demandes',
  },
  en: {
    // Navigation
    dashboard: 'Dashboard',
    myLeaves: 'My Leaves',
    newRequest: 'New Request',
    approvals: 'Approvals',
    myTeam: 'My Team',
    analytics: 'HR Analytics',
    userManagement: 'User Management',
    holidays: 'Holidays',
    settings: 'Settings',
    admin: 'Administration',
    auditLogs: 'Audit Logs',
    logout: 'Logout',
    
    // Leave Types
    leaveTypes: {
      ANNUAL: 'Annual Leave',
      SICK: 'Sick Leave',
      MATERNITY: 'Maternity Leave',
      PATERNITY: 'Paternity Leave',
      BEREAVEMENT: 'Bereavement Leave',
    },
    
    // Roles
    roles: {
      EMPLOYEE: 'Employee',
      MANAGER: 'Manager',
      HR_ADMIN: 'HR Admin',
      SUPER_ADMIN: 'Super Admin',
    },
    
    // Status
    status: 'Status',
    statusLabels: {
      DRAFT: 'Draft',
      PENDING_MANAGER: 'Pending Manager',
      PENDING_HR: 'Pending HR',
      APPROVED: 'Approved',
      REJECTED_MANAGER: 'Rejected by Manager',
      REJECTED_HR: 'Rejected by HR',
      CANCELLED: 'Cancelled',
    },
    
    // Common
    days: 'days',
    available: 'Available',
    used: 'Used',
    pending: 'Pending',
    submit: 'Submit',
    cancel: 'Cancel',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    deactivate: 'Deactivate',
    activate: 'Activate',
    active: 'Active',
    inactive: 'Inactive',
    actions: 'Actions',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    
    // Form
    startDate: 'Start Date',
    endDate: 'End Date',
    reason: 'Reason',
    leaveType: 'Leave Type',
    
    // User Management
    addUser: 'Add User',
    editUser: 'Edit User',
    firstName: 'First Name',
    lastName: 'Last Name',
    email: 'Email',
    role: 'Role',
    department: 'Department',
    manager: 'Manager',
    assignManager: 'Assign Manager',
    hireDate: 'Hire Date',
    sector: 'Sector',
    public: 'Public',
    private: 'Private',
    allUsers: 'All users',
    activeUsers: 'Active users',
    inactiveUsers: 'Inactive users',
    noUsersFound: 'No users found',
    userCreated: 'User created successfully',
    userUpdated: 'User updated',
    userDeactivated: 'User deactivated',
    confirmDeactivate: 'Are you sure you want to deactivate this user?',
    
    // Validation
    required: 'This field is required',
    maxDaysExceeded: 'Annual leave cannot exceed 15 days (Haitian Labor Code)',
    insufficientBalance: 'Insufficient balance',
    invalidDateRange: 'End date must be after start date',
    invalidEmail: 'Invalid email address',
    unauthorized: 'Unauthorized access',
    forbidden: 'Forbidden action',
    
    // Dashboard
    welcome: 'Welcome',
    leaveBalance: 'Leave Balance',
    recentActivity: 'Recent Activity',
    quickActions: 'Quick Actions',
    pendingRequests: 'Pending Requests',
    upcomingLeaves: 'Upcoming Leaves',
    teamRequests: 'Team Requests',
    allRequests: 'All Requests',
  },
} as const;

export type TranslationKey = keyof typeof translations.fr;
export function useTranslation() {
  const { language } = usePreferencesStore();
  return translations[language];
}
