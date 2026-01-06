import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  UserX,
  UserCheck,
  ChevronDown,
  X,
  Building2,
  Shield,
  AlertTriangle,
  Award,
  TrendingUp,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import {
  useAuthStore,
  useUserManagementStore,
  usePreferencesStore,
  useTranslation,
  hasPermission,
  UserRole,
} from '@/stores';
import { Button, Input, Select, Card, CardHeader, CardTitle, CardContent, Badge } from '@/components/ui';

// ============================================================================
// LEAVE CLASS MOCK DATA (shared with AdminPanel)
// ============================================================================

interface LeaveClassOption {
  id: string;
  name: string;
  code: string;
  level: number;
  color: string;
  isDefault: boolean;
  entitlements: {
    annualLeave: number;
    sickLeave: number;
  };
}

const availableLeaveClasses: LeaveClassOption[] = [
  { id: 'class-001', name: 'Stagiaire', code: 'STG', level: 1, color: 'bg-slate-500', isDefault: false, entitlements: { annualLeave: 10, sickLeave: 5 } },
  { id: 'class-002', name: 'Employé Standard', code: 'EMP', level: 2, color: 'bg-blue-500', isDefault: true, entitlements: { annualLeave: 15, sickLeave: 15 } },
  { id: 'class-003', name: 'Cadre', code: 'CAD', level: 3, color: 'bg-purple-500', isDefault: false, entitlements: { annualLeave: 20, sickLeave: 20 } },
  { id: 'class-004', name: 'Cadre Supérieur', code: 'SUP', level: 4, color: 'bg-amber-500', isDefault: false, entitlements: { annualLeave: 25, sickLeave: 25 } },
  { id: 'class-005', name: 'Direction', code: 'DIR', level: 5, color: 'bg-red-500', isDefault: false, entitlements: { annualLeave: 30, sickLeave: 30 } },
];

// ============================================================================
// TYPES & SCHEMA
// ============================================================================

const createUserSchema = (t: ReturnType<typeof useTranslation>) =>
  z.object({
    firstName: z.string().min(1, t.required),
    lastName: z.string().min(1, t.required),
    email: z.string().email(t.invalidEmail),
    role: z.enum(['EMPLOYEE', 'MANAGER', 'HR_ADMIN', 'SUPER_ADMIN']),
    departmentId: z.string().min(1, t.required),
    sector: z.enum(['PUBLIC', 'PRIVATE']),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
    managerId: z.string().optional(),
    hireDate: z.string().min(1, t.required),
    leaveClassId: z.string().min(1, t.required),
  });

type CreateUserFormData = z.infer<ReturnType<typeof createUserSchema>>;

// ============================================================================
// ROLE BADGE COMPONENT
// ============================================================================

function RoleBadge({ role }: { role: UserRole }) {
  const t = useTranslation();
  
  const variants: Record<UserRole, 'default' | 'primary' | 'warning' | 'destructive'> = {
    EMPLOYEE: 'default',
    MANAGER: 'primary',
    HR_ADMIN: 'warning',
    SUPER_ADMIN: 'destructive',
  };

  return (
    <Badge variant={variants[role]}>
      {t.roles[role]}
    </Badge>
  );
}

// ============================================================================
// USER FORM MODAL
// ============================================================================

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
    departmentId: string;
    sector: 'PUBLIC' | 'PRIVATE';
    gender: 'MALE' | 'FEMALE' | 'OTHER';
    managerId?: string;
    hireDate: string;
  };
}

function UserFormModal({ isOpen, onClose, editUser }: UserFormModalProps) {
  const t = useTranslation();
  const { language } = usePreferencesStore();
  const { users, departments, createUser, updateUser, isLoading } = useUserManagementStore();
  const { user: currentUser } = useAuthStore();
  
  const schema = useMemo(() => createUserSchema(t), [t]);
  
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(schema),
    defaultValues: editUser || {
      firstName: '',
      lastName: '',
      email: '',
      role: 'EMPLOYEE',
      departmentId: '',
      sector: 'PUBLIC',
      gender: 'MALE',
      managerId: '',
      hireDate: new Date().toISOString().split('T')[0],
    },
  });

  useEffect(() => {
    if (editUser) {
      reset(editUser);
    } else {
      reset({
        firstName: '',
        lastName: '',
        email: '',
        role: 'EMPLOYEE',
        departmentId: '',
        sector: 'PUBLIC',
        gender: 'MALE',
        managerId: '',
        hireDate: new Date().toISOString().split('T')[0],
      });
    }
  }, [editUser, reset]);

  const watchedRole = watch('role');
  
  // Filter managers for dropdown
  const managers = useMemo(
    () => users.filter((u) => u.role === 'MANAGER' || u.role === 'HR_ADMIN'),
    [users]
  );

  const onSubmit = async (data: CreateUserFormData) => {
    try {
      const department = departments.find((d) => d.id === data.departmentId);
      const manager = managers.find((m) => m.id === data.managerId);
      
      const userData = {
        ...data,
        department: department?.name || '',
        managerName: manager ? `${manager.firstName} ${manager.lastName}` : undefined,
        isActive: true,
      };

      if (editUser) {
        await updateUser(editUser.id, userData);
        toast.success(t.userUpdated);
      } else {
        await createUser(userData as any);
        toast.success(t.userCreated);
      }
      
      onClose();
    } catch (error) {
      toast.error(t.forbidden);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {editUser ? t.editUser : t.addUser}
            </h2>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="p-6">
            <div className="space-y-4">
              {/* Name Row */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t.firstName}
                  {...register('firstName')}
                  error={errors.firstName?.message}
                  required
                />
                <Input
                  label={t.lastName}
                  {...register('lastName')}
                  error={errors.lastName?.message}
                  required
                />
              </div>

              {/* Email */}
              <Input
                type="email"
                label={t.email}
                {...register('email')}
                error={errors.email?.message}
                required
              />

              {/* Role & Department */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  name="role"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      label={t.role}
                      options={[
                        { value: 'EMPLOYEE', label: t.roles.EMPLOYEE },
                        { value: 'MANAGER', label: t.roles.MANAGER },
                        ...(currentUser?.role === 'SUPER_ADMIN'
                          ? [
                              { value: 'HR_ADMIN', label: t.roles.HR_ADMIN },
                              { value: 'SUPER_ADMIN', label: t.roles.SUPER_ADMIN },
                            ]
                          : []),
                      ]}
                      error={errors.role?.message}
                      required
                    />
                  )}
                />
                <Controller
                  name="departmentId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      label={t.department}
                      options={departments.map((d) => ({ value: d.id, label: d.name }))}
                      error={errors.departmentId?.message}
                      required
                    />
                  )}
                />
              </div>

              {/* Sector & Gender */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  name="sector"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      label={t.sector}
                      options={[
                        { value: 'PUBLIC', label: t.public },
                        { value: 'PRIVATE', label: t.private },
                      ]}
                      required
                    />
                  )}
                />
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      label={language === 'fr' ? 'Sexe' : 'Sex'}
                      options={[
                        { value: 'MALE', label: language === 'fr' ? 'Homme' : 'Male' },
                        { value: 'FEMALE', label: language === 'fr' ? 'Femme' : 'Female' },
                        { value: 'OTHER', label: language === 'fr' ? 'Autre' : 'Other' },
                      ]}
                      required
                    />
                  )}
                />
              </div>

              {/* Manager (only for Employee role) */}
              {(watchedRole === 'EMPLOYEE' || watchedRole === 'MANAGER') && (
                <Controller
                  name="managerId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      label={t.assignManager}
                      options={[
                        { value: '', label: language === 'fr' ? '-- Aucun --' : '-- None --' },
                        ...managers.map((m) => ({
                          value: m.id,
                          label: `${m.firstName} ${m.lastName}`,
                        })),
                      ]}
                    />
                  )}
                />
              )}

              {/* Hire Date */}
              <Input
                type="date"
                label={t.hireDate}
                {...register('hireDate')}
                error={errors.hireDate?.message}
                required
              />
            </div>

            {/* Actions */}
            <div className="mt-6 flex gap-3 border-t border-slate-200 pt-6 dark:border-slate-700">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
                {t.cancel}
              </Button>
              <Button type="submit" className="flex-1" isLoading={isSubmitting || isLoading}>
                {editUser ? t.save : t.addUser}
              </Button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================================================
// MAIN USER MANAGEMENT PAGE
// ============================================================================

export function UserManagement() {
  const navigate = useNavigate();
  const t = useTranslation();
  const { language } = usePreferencesStore();
  const { user } = useAuthStore();
  const { users, fetchUsers, deactivateUser, isLoading, error } = useUserManagementStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState<string | null>(null);

  // Check permission
  useEffect(() => {
    if (!hasPermission(user?.role, 'VIEW_USERS')) {
      navigate('/dashboard');
      toast.error(t.unauthorized);
    } else {
      fetchUsers();
    }
  }, [user?.role, navigate, fetchUsers, t.unauthorized]);

  // Filter users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Search filter
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        u.firstName.toLowerCase().includes(searchLower) ||
        u.lastName.toLowerCase().includes(searchLower) ||
        u.email.toLowerCase().includes(searchLower) ||
        u.department.toLowerCase().includes(searchLower);

      // Role filter
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;

      // Status filter
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && u.isActive) ||
        (statusFilter === 'INACTIVE' && !u.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const handleEdit = (userData: any) => {
    setEditingUser(userData);
    setIsModalOpen(true);
  };

  const handleDeactivate = async (userId: string) => {
    try {
      await deactivateUser(userId);
      toast.success(t.userDeactivated);
      setConfirmDeactivate(null);
    } catch (error) {
      toast.error(t.forbidden);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  // Stats
  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter((u) => u.isActive).length,
    inactive: users.filter((u) => !u.isActive).length,
    byRole: {
      EMPLOYEE: users.filter((u) => u.role === 'EMPLOYEE').length,
      MANAGER: users.filter((u) => u.role === 'MANAGER').length,
      HR_ADMIN: users.filter((u) => u.role === 'HR_ADMIN').length,
      SUPER_ADMIN: users.filter((u) => u.role === 'SUPER_ADMIN').length,
    },
  }), [users]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.userManagement}
          </h1>
          <p className="mt-1 text-slate-500">
            {language === 'fr'
              ? `${stats.total} utilisateurs • ${stats.active} actifs`
              : `${stats.total} users • ${stats.active} active`}
          </p>
        </div>
        
        {hasPermission(user?.role, 'CREATE_USER') && (
          <Button onClick={() => setIsModalOpen(true)} className="gap-2">
            <UserPlus className="h-4 w-4" />
            {t.addUser}
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: t.allUsers, value: stats.total, color: 'bg-slate-500' },
          { label: t.activeUsers, value: stats.active, color: 'bg-emerald-500' },
          { label: t.roles.MANAGER, value: stats.byRole.MANAGER, color: 'bg-blue-500' },
          { label: t.roles.HR_ADMIN, value: stats.byRole.HR_ADMIN, color: 'bg-amber-500' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <div className={cn('rounded-xl p-3', stat.color)}>
                  <Users className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={t.search + '...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as UserRole | 'ALL')}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="ALL">{language === 'fr' ? 'Tous les rôles' : 'All roles'}</option>
              <option value="EMPLOYEE">{t.roles.EMPLOYEE}</option>
              <option value="MANAGER">{t.roles.MANAGER}</option>
              <option value="HR_ADMIN">{t.roles.HR_ADMIN}</option>
              <option value="SUPER_ADMIN">{t.roles.SUPER_ADMIN}</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE')}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="ALL">{language === 'fr' ? 'Tous les statuts' : 'All statuses'}</option>
              <option value="ACTIVE">{t.active}</option>
              <option value="INACTIVE">{t.inactive}</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {language === 'fr' ? 'Utilisateur' : 'User'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t.role}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t.department}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t.manager}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t.status}
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <Users className="mx-auto h-12 w-12 text-slate-300" />
                      <p className="mt-4 text-slate-500">{t.noUsersFound}</p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((usr) => (
                    <motion.tr
                      key={usr.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="group hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 font-semibold text-white">
                            {usr.firstName[0]}{usr.lastName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">
                              {usr.firstName} {usr.lastName}
                            </p>
                            <p className="text-sm text-slate-500">{usr.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <RoleBadge role={usr.role} />
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                        {usr.department}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                        {usr.managerName || '-'}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={usr.isActive ? 'success' : 'default'}>
                          {usr.isActive ? t.active : t.inactive}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {hasPermission(user?.role, 'EDIT_USER') && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(usr)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                          {hasPermission(user?.role, 'DEACTIVATE_USER') && usr.isActive && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:bg-red-50 hover:text-red-600"
                              onClick={() => setConfirmDeactivate(usr.id)}
                            >
                              <UserX className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* User Form Modal */}
      <UserFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        editUser={editingUser}
      />

      {/* Confirm Deactivate Dialog */}
      <AnimatePresence>
        {confirmDeactivate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setConfirmDeactivate(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {t.deactivate}
                  </h3>
                  <p className="text-sm text-slate-500">{t.confirmDeactivate}</p>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setConfirmDeactivate(null)}
                >
                  {t.cancel}
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => handleDeactivate(confirmDeactivate)}
                >
                  {t.deactivate}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default UserManagement;
