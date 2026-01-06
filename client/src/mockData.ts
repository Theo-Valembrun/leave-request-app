// ============================================================================
// MOCK DATA FOR FRONTEND PREVIEW
// This file provides dummy data to preview the UI without a backend connection
// ============================================================================

// Types (inline to avoid import issues)
export enum SectorType {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
}

export enum UserRole {
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER',
  HR_OFFICER = 'HR_OFFICER',
  ADMIN = 'ADMIN',
}

export enum LeaveType {
  ANNUAL = 'ANNUAL',
  SICK = 'SICK',
  MATERNITY = 'MATERNITY',
  PATERNITY = 'PATERNITY',
  BEREAVEMENT = 'BEREAVEMENT',
  MARRIAGE = 'MARRIAGE',
  UNPAID = 'UNPAID',
}

export enum RequestStatus {
  DRAFT = 'DRAFT',
  PENDING_MANAGER = 'PENDING_MANAGER',
  PENDING_HR = 'PENDING_HR',
  APPROVED = 'APPROVED',
  REJECTED_MANAGER = 'REJECTED_MANAGER',
  REJECTED_HR = 'REJECTED_HR',
  CANCELLED = 'CANCELLED',
}

// User Interface
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  employeeId: string;
  departmentId: string;
  jobTitle: string;
  role: UserRole;
  sector: SectorType;
  hireDate: string;
  managerId: string | null;
}

// Leave Balance Interface
export interface LeaveBalance {
  id: string;
  userId: string;
  leaveType: LeaveType;
  year: number;
  entitledDays: number;
  usedDays: number;
  pendingDays: number;
  carriedOverDays: number;
}

// Leave Request Interface
export interface LeaveRequest {
  id: string;
  userId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: RequestStatus;
  createdAt: string;
}

// ============================================================================
// MOCK USER - Jean Pierre, Fonctionnaire Public avec 8 ans d'ancienneté
// ============================================================================
export const mockUser: User = {
  id: 'usr-001',
  email: 'jean.pierre@haiti.gov.ht',
  firstName: 'Jean',
  lastName: 'Pierre',
  employeeId: 'EMP-2018-0042',
  departmentId: 'dept-001',
  jobTitle: 'Analyste Financier',
  role: UserRole.EMPLOYEE,
  sector: SectorType.PUBLIC, // Secteur public = bonus d'ancienneté
  hireDate: '2018-03-15',
  managerId: 'usr-002',
};

// ============================================================================
// MOCK LEAVE BALANCES - Pour l'année 2026
// ============================================================================
export const mockLeaveBalances: LeaveBalance[] = [
  {
    id: 'bal-001',
    userId: 'usr-001',
    leaveType: LeaveType.ANNUAL,
    year: 2026,
    entitledDays: 18, // 15 base + 3 bonus (5-10 ans ancienneté secteur public)
    usedDays: 3,
    pendingDays: 2,
    carriedOverDays: 0,
  },
  {
    id: 'bal-002',
    userId: 'usr-001',
    leaveType: LeaveType.SICK,
    year: 2026,
    entitledDays: 15,
    usedDays: 2,
    pendingDays: 0,
    carriedOverDays: 0,
  },
  {
    id: 'bal-003',
    userId: 'usr-001',
    leaveType: LeaveType.PATERNITY,
    year: 2026,
    entitledDays: 10,
    usedDays: 0,
    pendingDays: 0,
    carriedOverDays: 0,
  },
  {
    id: 'bal-004',
    userId: 'usr-001',
    leaveType: LeaveType.BEREAVEMENT,
    year: 2026,
    entitledDays: 5,
    usedDays: 0,
    pendingDays: 0,
    carriedOverDays: 0,
  },
];

// ============================================================================
// MOCK LEAVE REQUESTS - Historique des demandes
// ============================================================================
export const mockLeaveRequests: LeaveRequest[] = [
  {
    id: 'req-001',
    userId: 'usr-001',
    leaveType: LeaveType.ANNUAL,
    startDate: '2026-02-10',
    endDate: '2026-02-12',
    totalDays: 3,
    reason: 'Vacances familiales',
    status: RequestStatus.APPROVED,
    createdAt: '2026-01-28T10:00:00Z',
  },
  {
    id: 'req-002',
    userId: 'usr-001',
    leaveType: LeaveType.SICK,
    startDate: '2026-01-20',
    endDate: '2026-01-21',
    totalDays: 2,
    reason: 'Grippe',
    status: RequestStatus.APPROVED,
    createdAt: '2026-01-20T08:00:00Z',
  },
  {
    id: 'req-003',
    userId: 'usr-001',
    leaveType: LeaveType.ANNUAL,
    startDate: '2026-03-15',
    endDate: '2026-03-16',
    totalDays: 2,
    reason: 'Événement personnel',
    status: RequestStatus.PENDING_MANAGER,
    createdAt: '2026-03-01T09:00:00Z',
  },
  {
    id: 'req-004',
    userId: 'usr-001',
    leaveType: LeaveType.ANNUAL,
    startDate: '2026-04-20',
    endDate: '2026-04-25',
    totalDays: 5,
    reason: 'Voyage',
    status: RequestStatus.REJECTED_MANAGER,
    createdAt: '2026-03-10T14:00:00Z',
  },
];

// ============================================================================
// MOCK ELIGIBILITY RESPONSES
// ============================================================================
export const mockEligibilityAnnual = {
  eligible: true,
  baseEntitlement: 15,
  seniorityBonus: 3,
  totalEntitlement: 18,
  usedDays: 3,
  pendingDays: 2,
  availableDays: 13,
  calculationDetails: {
    yearsOfService: 8,
    sector: SectorType.PUBLIC,
    bonusCategory: '5-10 ans',
    legalReference: 'Code du Travail Haïtien, Articles 148-165',
  },
};

export const mockEligibilitySick = {
  eligible: true,
  entitlement: 15,
  usedDays: 2,
  availableDays: 13,
  requiresCertificate: true,
  certificateRequiredAfterDays: 3,
};

// ============================================================================
// MOCK API FUNCTIONS - Simulate API calls with delays
// ============================================================================
export const mockApi = {
  delay: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  getCurrentUser: async (): Promise<User> => {
    await mockApi.delay(300);
    return mockUser;
  },

  getLeaveBalances: async (): Promise<LeaveBalance[]> => {
    await mockApi.delay(400);
    return mockLeaveBalances;
  },

  getLeaveRequests: async (): Promise<LeaveRequest[]> => {
    await mockApi.delay(350);
    return mockLeaveRequests;
  },

  checkEligibility: async (leaveType: LeaveType): Promise<typeof mockEligibilityAnnual | typeof mockEligibilitySick> => {
    await mockApi.delay(500);
    if (leaveType === LeaveType.SICK) {
      return mockEligibilitySick;
    }
    return mockEligibilityAnnual;
  },

  submitLeaveRequest: async (data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
    await mockApi.delay(800);
    return {
      id: `req-${Date.now()}`,
      userId: mockUser.id,
      leaveType: data.leaveType || LeaveType.ANNUAL,
      startDate: data.startDate || '',
      endDate: data.endDate || '',
      totalDays: data.totalDays || 1,
      reason: data.reason || '',
      status: RequestStatus.PENDING_MANAGER,
      createdAt: new Date().toISOString(),
    };
  },
};
