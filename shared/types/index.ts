// ============================================================================
// TYPESCRIPT TYPES - Leave Management Application
// Haitian Labor Code Compliant
// ============================================================================

// ============================================================================
// ENUMS
// ============================================================================

export enum SectorType {
  PRIVATE = 'PRIVATE',
  PUBLIC = 'PUBLIC'
}

export enum UserRole {
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER',
  HR_ADMIN = 'HR_ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN'
}

export enum LeaveType {
  ANNUAL = 'ANNUAL',           // Congé Annuel
  SICK = 'SICK',               // Congé Maladie
  MATERNITY = 'MATERNITY',     // Congé Maternité
  PATERNITY = 'PATERNITY',     // Congé Paternité
  UNPAID = 'UNPAID',           // Congé Sans Solde
  BEREAVEMENT = 'BEREAVEMENT', // Congé de Deuil
  MARRIAGE = 'MARRIAGE',       // Congé de Mariage
  SPECIAL = 'SPECIAL'          // Congé Spécial
}

export enum RequestStatus {
  DRAFT = 'DRAFT',
  PENDING_MANAGER = 'PENDING_MANAGER',
  PENDING_HR = 'PENDING_HR',
  APPROVED = 'APPROVED',
  REJECTED_MANAGER = 'REJECTED_MANAGER',
  REJECTED_HR = 'REJECTED_HR',
  CANCELLED = 'CANCELLED'
}

export enum Language {
  FR = 'fr',
  EN = 'en'
}

export enum Theme {
  LIGHT = 'light',
  DARK = 'dark'
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

// ============================================================================
// INTERFACES
// ============================================================================

// ----------------------------------------------------------------------------
// User Related
// ----------------------------------------------------------------------------

export interface Department {
  id: string;
  nameEn: string;
  nameFr: string;
  code: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  employeeId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  
  // Employment
  departmentId?: string;
  department?: Department;
  managerId?: string;
  manager?: User;
  role: UserRole;
  sector: SectorType;
  jobTitle?: string;
  
  // Dates
  hireDate: Date;
  birthDate?: Date;
  
  // Personal
  gender?: Gender;
  expectedDueDate?: Date;  // For maternity leave
  
  // Preferences
  preferredLanguage: Language;
  preferredTheme: Theme;
  
  // Status
  isActive: boolean;
  lastLogin?: Date;
  
  // Computed
  yearsOfService?: number;
  fullName?: string;
  
  // Audit
  createdAt: Date;
  updatedAt: Date;
}

export interface UserCreateDTO {
  employeeId: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  departmentId?: string;
  managerId?: string;
  role: UserRole;
  sector: SectorType;
  jobTitle?: string;
  hireDate: Date;
  birthDate?: Date;
  gender?: Gender;
}

export interface UserUpdateDTO {
  firstName?: string;
  lastName?: string;
  phone?: string;
  departmentId?: string;
  managerId?: string;
  role?: UserRole;
  sector?: SectorType;
  jobTitle?: string;
  preferredLanguage?: Language;
  preferredTheme?: Theme;
}

// ----------------------------------------------------------------------------
// Leave Policy
// ----------------------------------------------------------------------------

export interface LeavePolicy {
  id: string;
  leaveType: LeaveType;
  sector: SectorType;
  
  // Quota
  baseQuotaDays: number;
  minServiceMonths: number;
  
  // Seniority bonuses (Public Sector)
  seniorityBonus5Years: number;
  seniorityBonus10Years: number;
  
  // Accumulation
  isCumulative: boolean;
  maxAccumulationYears: number;
  forceMajeureEnabled: boolean;
  
  // Requirements
  requiresMedicalCertificate: boolean;
  requiresDocumentUpload: boolean;
  minDaysBeforeStart: number;
  
  // Validity
  effectiveDate: Date;
  expiryDate?: Date;
  
  createdAt: Date;
  updatedAt: Date;
}

// ----------------------------------------------------------------------------
// Leave Balance
// ----------------------------------------------------------------------------

export interface LeaveBalance {
  id: string;
  userId: string;
  leaveType: LeaveType;
  year: number;
  
  entitledDays: number;
  usedDays: number;
  pendingDays: number;
  carriedOverDays: number;
  
  // Computed
  availableDays?: number;
  
  // Force Majeure
  forceMajeureActive: boolean;
  forceMajeureReason?: string;
  forceMajeureApprovedBy?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface LeaveBalanceSummary {
  leaveType: LeaveType;
  entitled: number;
  used: number;
  pending: number;
  available: number;
  carriedOver: number;
}

// ----------------------------------------------------------------------------
// Leave Request
// ----------------------------------------------------------------------------

export interface LeaveRequest {
  id: string;
  userId: string;
  user?: User;
  leaveType: LeaveType;
  
  // Dates
  startDate: Date;
  endDate: Date;
  totalDays: number;
  
  // Half-day
  isHalfDayStart: boolean;
  isHalfDayEnd: boolean;
  
  // Request info
  reason?: string;
  status: RequestStatus;
  
  // Maternity specific
  expectedDueDate?: Date;
  
  // Workflow
  submittedAt?: Date;
  
  // Manager approval
  managerId?: string;
  manager?: User;
  managerActionAt?: Date;
  managerComments?: string;
  
  // HR approval
  hrAdminId?: string;
  hrAdmin?: User;
  hrActionAt?: Date;
  hrComments?: string;
  
  finalStatusAt?: Date;
  
  // Documents
  documents?: LeaveRequestDocument[];
  
  // Audit
  createdAt: Date;
  updatedAt: Date;
}

export interface LeaveRequestCreateDTO {
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  isHalfDayStart?: boolean;
  isHalfDayEnd?: boolean;
  reason?: string;
  expectedDueDate?: Date;  // For maternity
}

export interface LeaveRequestDocument {
  id: string;
  leaveRequestId: string;
  documentType: string;
  fileName: string;
  filePath: string;
  fileSize?: number;
  mimeType?: string;
  isVerified: boolean;
  verifiedBy?: string;
  verifiedAt?: Date;
  uploadedAt: Date;
  uploadedBy?: string;
}

// ----------------------------------------------------------------------------
// Approval Workflow
// ----------------------------------------------------------------------------

export interface ApprovalAction {
  requestId: string;
  action: 'APPROVE' | 'REJECT';
  comments?: string;
}

export interface ApprovalHistory {
  id: string;
  leaveRequestId: string;
  action: string;
  previousStatus: RequestStatus;
  newStatus: RequestStatus;
  performedBy: string;
  performer?: User;
  comments?: string;
  performedAt: Date;
}

// ----------------------------------------------------------------------------
// Leave Eligibility
// ----------------------------------------------------------------------------

export interface LeaveEligibility {
  isEligible: boolean;
  leaveType: LeaveType;
  availableDays: number;
  requestedDays: number;
  
  // Validation results
  errors: EligibilityError[];
  warnings: EligibilityWarning[];
  
  // Policy info
  policy?: LeavePolicy;
  requiresDocuments: string[];
}

export interface EligibilityError {
  code: string;
  messageEn: string;
  messageFr: string;
}

export interface EligibilityWarning {
  code: string;
  messageEn: string;
  messageFr: string;
}

// ----------------------------------------------------------------------------
// Public Holiday
// ----------------------------------------------------------------------------

export interface PublicHoliday {
  id: string;
  holidayDate: Date;
  nameEn: string;
  nameFr: string;
  isRecurring: boolean;
  year?: number;
}

// ----------------------------------------------------------------------------
// Notification
// ----------------------------------------------------------------------------

export interface Notification {
  id: string;
  userId: string;
  titleEn: string;
  titleFr: string;
  messageEn: string;
  messageFr: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

// ----------------------------------------------------------------------------
// API Response Types
// ----------------------------------------------------------------------------

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ----------------------------------------------------------------------------
// Dashboard Types
// ----------------------------------------------------------------------------

export interface DashboardStats {
  pendingRequests: number;
  approvedThisMonth: number;
  rejectedThisMonth: number;
  upcomingLeaves: LeaveRequest[];
  recentActivity: ApprovalHistory[];
}

export interface ManagerDashboard extends DashboardStats {
  teamMembers: number;
  pendingApprovals: LeaveRequest[];
  teamOnLeave: User[];
}

export interface HRDashboard extends DashboardStats {
  totalEmployees: number;
  pendingHRApprovals: LeaveRequest[];
  leavesByType: { type: LeaveType; count: number }[];
  leavesByDepartment: { department: string; count: number }[];
}

// ----------------------------------------------------------------------------
// Authentication Types
// ----------------------------------------------------------------------------

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  sector: SectorType;
  iat: number;
  exp: number;
}
