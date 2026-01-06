// ============================================================================
// MOCK DATA - For Frontend Development Without Backend
// ============================================================================

import { 
  User, 
  LeaveRequest, 
  LeaveBalance, 
  LeaveType, 
  RequestStatus, 
  SectorType, 
  UserRole,
  LeaveEligibility,
  Language,
  Theme,
  Gender
} from './types';

// ============================================================================
// MOCK USER
// ============================================================================

export const mockUser: User = {
  id: 'user-001',
  employeeId: 'EMP-2024-001',
  email: 'jean.pierre@example.ht',
  firstName: 'Jean',
  lastName: 'Pierre',
  phone: '+509 3456 7890',
  departmentId: 'dept-001',
  managerId: 'manager-001',
  role: UserRole.EMPLOYEE,
  sector: SectorType.PUBLIC,
  jobTitle: 'Analyste Financier',
  hireDate: new Date('2020-03-15'),
  birthDate: new Date('1990-05-20'),
  gender: Gender.MALE,
  preferredLanguage: Language.FR,
  preferredTheme: Theme.LIGHT,
  isActive: true,
  yearsOfService: 5,
  fullName: 'Jean Pierre',
  createdAt: new Date('2020-03-15'),
  updatedAt: new Date('2024-01-10'),
};

export const mockManager: User = {
  id: 'manager-001',
  employeeId: 'EMP-2018-042',
  email: 'marie.louis@example.ht',
  firstName: 'Marie',
  lastName: 'Louis',
  role: UserRole.MANAGER,
  sector: SectorType.PUBLIC,
  jobTitle: 'Chef de Département',
  hireDate: new Date('2018-01-10'),
  gender: Gender.FEMALE,
  preferredLanguage: Language.FR,
  preferredTheme: Theme.LIGHT,
  isActive: true,
  createdAt: new Date('2018-01-10'),
  updatedAt: new Date('2024-01-10'),
};

// ============================================================================
// MOCK LEAVE BALANCES
// ============================================================================

export const mockLeaveBalances: LeaveBalance[] = [
  {
    id: 'bal-001',
    userId: 'user-001',
    leaveType: LeaveType.ANNUAL,
    year: 2026,
    entitledDays: 20, // Public sector, 5 years = 20 days
    usedDays: 5,
    pendingDays: 2,
    carriedOverDays: 0,
    forceMajeureActive: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'bal-002',
    userId: 'user-001',
    leaveType: LeaveType.SICK,
    year: 2026,
    entitledDays: 15,
    usedDays: 2,
    pendingDays: 0,
    carriedOverDays: 0,
    forceMajeureActive: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'bal-003',
    userId: 'user-001',
    leaveType: LeaveType.PATERNITY,
    year: 2026,
    entitledDays: 5, // Public sector only
    usedDays: 0,
    pendingDays: 0,
    carriedOverDays: 0,
    forceMajeureActive: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'bal-004',
    userId: 'user-001',
    leaveType: LeaveType.BEREAVEMENT,
    year: 2026,
    entitledDays: 5,
    usedDays: 0,
    pendingDays: 0,
    carriedOverDays: 0,
    forceMajeureActive: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// ============================================================================
// MOCK LEAVE REQUESTS
// ============================================================================

export const mockLeaveRequests: LeaveRequest[] = [
  {
    id: 'req-001',
    userId: 'user-001',
    user: mockUser,
    leaveType: LeaveType.ANNUAL,
    startDate: new Date('2026-02-10'),
    endDate: new Date('2026-02-14'),
    totalDays: 5,
    isHalfDayStart: false,
    isHalfDayEnd: false,
    reason: 'Vacances familiales à Jacmel',
    status: RequestStatus.PENDING_MANAGER,
    submittedAt: new Date('2026-01-05'),
    createdAt: new Date('2026-01-05'),
    updatedAt: new Date('2026-01-05'),
  },
  {
    id: 'req-002',
    userId: 'user-001',
    user: mockUser,
    leaveType: LeaveType.SICK,
    startDate: new Date('2025-12-15'),
    endDate: new Date('2025-12-16'),
    totalDays: 2,
    isHalfDayStart: false,
    isHalfDayEnd: false,
    reason: 'Grippe',
    status: RequestStatus.APPROVED,
    submittedAt: new Date('2025-12-14'),
    managerId: 'manager-001',
    manager: mockManager,
    managerActionAt: new Date('2025-12-14'),
    managerComments: 'Bon rétablissement!',
    hrAdminId: 'hr-001',
    hrActionAt: new Date('2025-12-14'),
    finalStatusAt: new Date('2025-12-14'),
    createdAt: new Date('2025-12-14'),
    updatedAt: new Date('2025-12-14'),
  },
  {
    id: 'req-003',
    userId: 'user-001',
    user: mockUser,
    leaveType: LeaveType.ANNUAL,
    startDate: new Date('2026-03-20'),
    endDate: new Date('2026-03-25'),
    totalDays: 4,
    isHalfDayStart: false,
    isHalfDayEnd: true,
    reason: 'Visite familiale au Cap-Haïtien',
    status: RequestStatus.PENDING_HR,
    submittedAt: new Date('2026-01-03'),
    managerId: 'manager-001',
    manager: mockManager,
    managerActionAt: new Date('2026-01-04'),
    managerComments: 'Approuvé, bon voyage!',
    createdAt: new Date('2026-01-03'),
    updatedAt: new Date('2026-01-04'),
  },
  {
    id: 'req-004',
    userId: 'user-001',
    user: mockUser,
    leaveType: LeaveType.ANNUAL,
    startDate: new Date('2025-11-01'),
    endDate: new Date('2025-11-02'),
    totalDays: 2,
    isHalfDayStart: false,
    isHalfDayEnd: false,
    reason: 'Fête des morts - visite au cimetière',
    status: RequestStatus.REJECTED_MANAGER,
    submittedAt: new Date('2025-10-25'),
    managerId: 'manager-001',
    manager: mockManager,
    managerActionAt: new Date('2025-10-26'),
    managerComments: 'Période de clôture financière, impossible d\'accorder ce congé.',
    finalStatusAt: new Date('2025-10-26'),
    createdAt: new Date('2025-10-25'),
    updatedAt: new Date('2025-10-26'),
  },
];

// ============================================================================
// MOCK ELIGIBILITY RESPONSE
// ============================================================================

export const mockEligibilitySuccess: LeaveEligibility = {
  isEligible: true,
  leaveType: LeaveType.ANNUAL,
  availableDays: 13,
  requestedDays: 5,
  errors: [],
  warnings: [
    {
      code: 'NON_CUMULATIVE_WARNING',
      messageEn: 'Annual leave is non-cumulative. Unused days will be forfeited at year end unless Force Majeure is approved.',
      messageFr: 'Le congé annuel est non cumulatif. Les jours non utilisés seront perdus à la fin de l\'année sauf si Force Majeure est approuvée.',
    },
  ],
  requiresDocuments: [],
};

export const mockEligibilityFailure: LeaveEligibility = {
  isEligible: false,
  leaveType: LeaveType.ANNUAL,
  availableDays: 3,
  requestedDays: 10,
  errors: [
    {
      code: 'INSUFFICIENT_BALANCE',
      messageEn: 'Insufficient annual leave balance. Available: 3 days, Requested: 10 days',
      messageFr: 'Solde de congé annuel insuffisant. Disponible: 3 jours, Demandé: 10 jours',
    },
  ],
  warnings: [],
  requiresDocuments: [],
};

export const mockEligibilitySickLeave: LeaveEligibility = {
  isEligible: true,
  leaveType: LeaveType.SICK,
  availableDays: 13,
  requestedDays: 2,
  errors: [],
  warnings: [],
  requiresDocuments: ['MEDICAL_CERTIFICATE'],
};

// ============================================================================
// MOCK PUBLIC HOLIDAYS (Haiti)
// ============================================================================

export const mockPublicHolidays = [
  { date: '2026-01-01', nameEn: "New Year's Day", nameFr: "Jour de l'An" },
  { date: '2026-01-02', nameEn: "Ancestors' Day", nameFr: 'Jour des Aïeux' },
  { date: '2026-04-14', nameEn: 'Pan-American Day', nameFr: 'Jour des Amériques' },
  { date: '2026-05-01', nameEn: 'Labor Day', nameFr: 'Fête du Travail' },
  { date: '2026-05-18', nameEn: 'Flag and University Day', nameFr: "Jour du Drapeau et de l'Université" },
  { date: '2026-10-17', nameEn: 'Dessalines Day', nameFr: 'Jour de Dessalines' },
  { date: '2026-11-01', nameEn: "All Saints' Day", nameFr: 'La Toussaint' },
  { date: '2026-11-02', nameEn: "All Souls' Day", nameFr: 'Jour des Morts' },
  { date: '2026-11-18', nameEn: 'Battle of Vertières Day', nameFr: 'Jour de la Bataille de Vertières' },
  { date: '2026-12-25', nameEn: 'Christmas Day', nameFr: 'Noël' },
];

// ============================================================================
// MOCK API FUNCTIONS
// ============================================================================

export const mockApi = {
  // Simulate API delay
  delay: (ms: number = 500) => new Promise((resolve) => setTimeout(resolve, ms)),

  // Get leave balances
  getBalances: async (): Promise<LeaveBalance[]> => {
    await mockApi.delay();
    return mockLeaveBalances;
  },

  // Get leave requests
  getRequests: async (): Promise<LeaveRequest[]> => {
    await mockApi.delay();
    return mockLeaveRequests;
  },

  // Check eligibility
  checkEligibility: async (leaveType: LeaveType, days: number): Promise<LeaveEligibility> => {
    await mockApi.delay(300);
    
    const balance = mockLeaveBalances.find((b) => b.leaveType === leaveType);
    const available = balance 
      ? balance.entitledDays + balance.carriedOverDays - balance.usedDays - balance.pendingDays 
      : 0;
    
    if (days > available) {
      return {
        ...mockEligibilityFailure,
        leaveType,
        availableDays: available,
        requestedDays: days,
      };
    }
    
    if (leaveType === LeaveType.SICK) {
      return { ...mockEligibilitySickLeave, requestedDays: days };
    }
    
    return { ...mockEligibilitySuccess, leaveType, availableDays: available, requestedDays: days };
  },

  // Submit request
  submitRequest: async (data: any): Promise<LeaveRequest> => {
    await mockApi.delay(800);
    return {
      id: `req-${Date.now()}`,
      userId: mockUser.id,
      user: mockUser,
      ...data,
      status: RequestStatus.PENDING_MANAGER,
      submittedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  },

  // Approve request
  approveRequest: async (requestId: string, comments: string): Promise<LeaveRequest> => {
    await mockApi.delay(500);
    const request = mockLeaveRequests.find((r) => r.id === requestId);
    if (!request) throw new Error('Request not found');
    
    const newStatus = request.status === RequestStatus.PENDING_MANAGER 
      ? RequestStatus.PENDING_HR 
      : RequestStatus.APPROVED;
    
    return { ...request, status: newStatus };
  },

  // Reject request  
  rejectRequest: async (requestId: string, comments: string): Promise<LeaveRequest> => {
    await mockApi.delay(500);
    const request = mockLeaveRequests.find((r) => r.id === requestId);
    if (!request) throw new Error('Request not found');
    
    const newStatus = request.status === RequestStatus.PENDING_MANAGER 
      ? RequestStatus.REJECTED_MANAGER 
      : RequestStatus.REJECTED_HR;
    
    return { ...request, status: newStatus };
  },
};

export default mockApi;
