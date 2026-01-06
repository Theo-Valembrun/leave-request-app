// ============================================================================
// ZUSTAND STORE - Global State Management
// Theme & Language State with Persistence
// ============================================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Theme, Language, Notification } from '../../shared/types';

// ============================================================================
// AUTH STORE
// ============================================================================

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setTokens: (accessToken: string) => void;
  login: (user: User, accessToken: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true,
      
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      
      setTokens: (accessToken) => set({ accessToken }),
      
      login: (user, accessToken) => set({
        user,
        accessToken,
        isAuthenticated: true,
        isLoading: false,
      }),
      
      logout: () => set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
      }),
      
      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        accessToken: state.accessToken,
      }),
    }
  )
);

// ============================================================================
// PREFERENCES STORE (Theme & Language)
// ============================================================================

interface PreferencesState {
  theme: Theme;
  language: Language;
  
  // Actions
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      theme: Theme.LIGHT,
      language: Language.FR,
      
      setTheme: (theme) => {
        // Apply theme to document
        if (theme === Theme.DARK) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        set({ theme });
      },
      
      toggleTheme: () => {
        const newTheme = get().theme === Theme.LIGHT ? Theme.DARK : Theme.LIGHT;
        // Apply theme to document
        if (newTheme === Theme.DARK) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        set({ theme: newTheme });
      },
      
      setLanguage: (language) => {
        document.documentElement.lang = language;
        set({ language });
      },
      
      toggleLanguage: () => {
        const newLang = get().language === Language.FR ? Language.EN : Language.FR;
        document.documentElement.lang = newLang;
        set({ language: newLang });
      },
    }),
    {
      name: 'preferences-storage',
      onRehydrateStorage: () => (state) => {
        // Apply saved preferences on app load
        if (state) {
          if (state.theme === Theme.DARK) {
            document.documentElement.classList.add('dark');
          }
          document.documentElement.lang = state.language;
        }
      },
    }
  )
);

// ============================================================================
// NOTIFICATIONS STORE
// ============================================================================

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  
  // Actions
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  
  setNotifications: (notifications) => set({
    notifications,
    unreadCount: notifications.filter((n) => !n.isRead).length,
  }),
  
  addNotification: (notification) => {
    const notifications = [notification, ...get().notifications];
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.isRead).length,
    });
  },
  
  markAsRead: (id) => {
    const notifications = get().notifications.map((n) =>
      n.id === id ? { ...n, isRead: true, readAt: new Date() } : n
    );
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.isRead).length,
    });
  },
  
  markAllAsRead: () => {
    const notifications = get().notifications.map((n) => ({
      ...n,
      isRead: true,
      readAt: new Date(),
    }));
    set({ notifications, unreadCount: 0 });
  },
  
  removeNotification: (id) => {
    const notifications = get().notifications.filter((n) => n.id !== id);
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.isRead).length,
    });
  },
  
  clearAll: () => set({ notifications: [], unreadCount: 0 }),
}));

// ============================================================================
// UI STORE (Sidebar, Modals, etc.)
// ============================================================================

interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  activeModal: string | null;
  modalData: unknown;
  
  // Actions
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  openModal: (modal: string, data?: unknown) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  sidebarOpen: true,
  sidebarCollapsed: false,
  activeModal: null,
  modalData: null,
  
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  
  toggleSidebar: () => set({ sidebarOpen: !get().sidebarOpen }),
  
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  
  openModal: (activeModal, modalData = null) => set({ activeModal, modalData }),
  
  closeModal: () => set({ activeModal: null, modalData: null }),
}));
