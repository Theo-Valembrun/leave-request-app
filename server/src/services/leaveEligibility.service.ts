// ============================================================================
// LEAVE ELIGIBILITY SERVICE
// Business Logic Implementation - Haitian Labor Code Compliant
// 
// This service implements leave entitlement calculations based on the
// Haitian Labor Code (Code du Travail Haïtien), specifically:
// - Articles 148-165: Annual Leave (Congé Annuel)
// - Public sector seniority bonuses per government regulations
// - Maternity leave: 12 weeks (84 days) per Article 327
// - Sick leave and other statutory entitlements
//
// @see https://www.ilo.org/dyn/natlex/natlex4.detail?p_lang=en&p_isn=71543
// ============================================================================

import { 
  User, 
  LeaveType, 
  SectorType, 
  LeavePolicy, 
  LeaveBalance,
  LeaveEligibility,
  EligibilityError,
  EligibilityWarning,
  LeaveRequestCreateDTO
} from '../../shared/types';
import { differenceInMonths, differenceInYears, differenceInDays, addWeeks, isBefore, startOfDay } from 'date-fns';

// ============================================================================
// CONSTANTS - Haitian Labor Code Reference
// ============================================================================

/**
 * Haitian Labor Code Leave Entitlements
 * 
 * These constants define the statutory leave entitlements as specified
 * in the Code du Travail Haïtien (Haitian Labor Code).
 * 
 * @constant
 * @property {Object} ANNUAL_LEAVE - Articles 148-165: Every worker is entitled
 *   to a minimum of 15 consecutive working days of paid annual leave after
 *   12 months of continuous service. Leave is non-cumulative unless Force
 *   Majeure circumstances are approved.
 * 
 * @property {Object} PUBLIC_SECTOR_BONUSES - Public sector employees receive
 *   additional leave based on years of service (ancienneté):
 *   - 0-5 years: 15 days (base)
 *   - 6-10 years: 20 days (+5 bonus)
 *   - 11+ years: 25 days (+10 bonus)
 * 
 * @property {Object} SICK_LEAVE - 15 days per year with medical certificate
 *   required for absences exceeding 3 consecutive days.
 * 
 * @property {Object} MATERNITY_LEAVE - Article 327: 12 weeks (84 days) total,
 *   with mandatory 4 weeks before expected delivery date.
 * 
 * @property {Object} PATERNITY_LEAVE - 5 days for public sector employees only.
 *   Private sector paternity leave is not mandated by law.
 */
const HAITIAN_LABOR_CODE = {
  // Annual Leave (Congé Annuel) - Articles 148-165
  ANNUAL_LEAVE: {
    MIN_DAYS: 15,
    MIN_SERVICE_MONTHS: 12,
    IS_CUMULATIVE: false,
    MAX_ACCUMULATION_YEARS: 2, // Only with Force Majeure
  },
  
  // Public Sector Seniority Bonuses
  PUBLIC_SECTOR_BONUSES: {
    TIER_1: { maxYears: 5, days: 15 },   // 0-5 years: 15 days
    TIER_2: { maxYears: 10, days: 20 },  // 6-10 years: 20 days
    TIER_3: { minYears: 11, days: 25 },  // 11+ years: 25 days
  },
  
  // Sick Leave (Congé Maladie)
  SICK_LEAVE: {
    DAYS_PER_YEAR: 15,
    REQUIRES_MEDICAL_CERTIFICATE: true,
    MEDICAL_CERT_THRESHOLD_DAYS: 3, // Certificate required after 3 days
  },
  
  // Maternity Leave (Congé Maternité)
  MATERNITY_LEAVE: {
    TOTAL_WEEKS: 12,
    WEEKS_BEFORE_DUE_DATE: 4,
    REQUIRES_MEDICAL_CERTIFICATE: true,
  },
  
  // Paternity Leave (Congé Paternité)
  PATERNITY_LEAVE: {
    PRIVATE_SECTOR_DAYS: 0,  // Not available
    PUBLIC_SECTOR_DAYS: 5,
  },
};

// ============================================================================
// MAIN ELIGIBILITY CALCULATOR
// ============================================================================

/**
 * Calculate leave eligibility based on Haitian Labor Code
 * 
 * This is the main business logic function that validates leave requests
 * against the statutory requirements defined in the Code du Travail Haïtien.
 * 
 * The function performs the following validations:
 * 1. Date validation (start/end dates, future dates)
 * 2. Minimum service requirements
 * 3. Leave type-specific rules (annual, sick, maternity, paternity)
 * 4. Balance availability
 * 5. Document requirements
 * 
 * @param {User} user - The employee requesting leave
 * @param {LeaveRequestCreateDTO} request - The leave request details
 * @param {LeaveBalance | null} balance - Current leave balance for the type
 * @param {LeavePolicy | null} policy - Applicable leave policy
 * @returns {LeaveEligibility} Eligibility result with errors/warnings
 * 
 * @example
 * const eligibility = calculateLeaveEligibility(
 *   currentUser,
 *   { leaveType: 'ANNUAL', startDate: '2026-02-01', endDate: '2026-02-05' },
 *   userBalance,
 *   annualLeavePolicy
 * );
 * 
 * if (!eligibility.isEligible) {
 *   console.error(eligibility.errors);
 * }
 */
export function calculateLeaveEligibility(
  user: User,
  request: LeaveRequestCreateDTO,
  balance: LeaveBalance | null,
  policy: LeavePolicy | null
): LeaveEligibility {
  const errors: EligibilityError[] = [];
  const warnings: EligibilityWarning[] = [];
  const requiredDocuments: string[] = [];
  
  // Calculate requested days
  const startDate = new Date(request.startDate);
  const endDate = new Date(request.endDate);
  const requestedDays = calculateBusinessDays(startDate, endDate, request.isHalfDayStart, request.isHalfDayEnd);
  
  // Calculate years of service
  const yearsOfService = calculateYearsOfService(user.hireDate);
  const monthsOfService = calculateMonthsOfService(user.hireDate);
  
  // Get available balance
  const availableDays = balance 
    ? balance.entitledDays + balance.carriedOverDays - balance.usedDays - balance.pendingDays
    : 0;
  
  // -------------------------------------------------------------------------
  // Common Validations
  // -------------------------------------------------------------------------
  
  // Check if start date is in the past
  if (isBefore(startDate, startOfDay(new Date()))) {
    errors.push({
      code: 'DATE_IN_PAST',
      messageEn: 'Start date cannot be in the past',
      messageFr: 'La date de début ne peut pas être dans le passé',
    });
  }
  
  // Check if end date is before start date
  if (isBefore(endDate, startDate)) {
    errors.push({
      code: 'INVALID_DATE_RANGE',
      messageEn: 'End date must be after start date',
      messageFr: 'La date de fin doit être après la date de début',
    });
  }
  
  // -------------------------------------------------------------------------
  // Leave Type Specific Validations
  // -------------------------------------------------------------------------
  
  switch (request.leaveType) {
    case LeaveType.ANNUAL:
      validateAnnualLeave(user, monthsOfService, yearsOfService, requestedDays, availableDays, balance, errors, warnings);
      break;
      
    case LeaveType.SICK:
      validateSickLeave(monthsOfService, requestedDays, availableDays, errors, warnings, requiredDocuments);
      break;
      
    case LeaveType.MATERNITY:
      validateMaternityLeave(user, startDate, request.expectedDueDate, errors, warnings, requiredDocuments);
      break;
      
    case LeaveType.PATERNITY:
      validatePaternityLeave(user, errors, warnings);
      break;
      
    default:
      // Generic validation for other leave types
      if (requestedDays > availableDays) {
        errors.push({
          code: 'INSUFFICIENT_BALANCE',
          messageEn: `Insufficient balance. Available: ${availableDays} days, Requested: ${requestedDays} days`,
          messageFr: `Solde insuffisant. Disponible: ${availableDays} jours, Demandé: ${requestedDays} jours`,
        });
      }
  }
  
  // Check if policy requires documents
  if (policy?.requiresDocumentUpload) {
    requiredDocuments.push('SUPPORTING_DOCUMENT');
  }
  
  return {
    isEligible: errors.length === 0,
    leaveType: request.leaveType,
    availableDays,
    requestedDays,
    errors,
    warnings,
    policy: policy || undefined,
    requiresDocuments: requiredDocuments,
  };
}

// ============================================================================
// ANNUAL LEAVE VALIDATION
// Congé Annuel - Articles 148-165 du Code du Travail
// ============================================================================

/**
 * Validate annual leave request per Haitian Labor Code Articles 148-165
 * 
 * Key rules implemented:
 * - Minimum 12 months of continuous service required
 * - Base entitlement: 15 consecutive working days
 * - Public sector seniority bonuses:
 *   - 0-5 years: 15 days
 *   - 6-10 years: 20 days (+5 bonus)
 *   - 11+ years: 25 days (+10 bonus)
 * - Annual leave is NON-CUMULATIVE (Article 152)
 * - Exception: Force Majeure allows accumulation up to 2 years
 * 
 * @param {User} user - Employee with sector and hire date
 * @param {number} monthsOfService - Calculated months since hire
 * @param {number} yearsOfService - Calculated years since hire
 * @param {number} requestedDays - Days requested in this leave
 * @param {number} availableDays - Current available balance
 * @param {LeaveBalance | null} balance - Full balance record
 * @param {EligibilityError[]} errors - Array to push errors to
 * @param {EligibilityWarning[]} warnings - Array to push warnings to
 */
function validateAnnualLeave(
  user: User,
  monthsOfService: number,
  yearsOfService: number,
  requestedDays: number,
  availableDays: number,
  balance: LeaveBalance | null,
  errors: EligibilityError[],
  warnings: EligibilityWarning[]
): void {
  const { ANNUAL_LEAVE, PUBLIC_SECTOR_BONUSES } = HAITIAN_LABOR_CODE;
  
  // Check minimum service requirement (1 year)
  if (monthsOfService < ANNUAL_LEAVE.MIN_SERVICE_MONTHS) {
    errors.push({
      code: 'MIN_SERVICE_NOT_MET',
      messageEn: `Minimum ${ANNUAL_LEAVE.MIN_SERVICE_MONTHS} months of service required for annual leave`,
      messageFr: `Un minimum de ${ANNUAL_LEAVE.MIN_SERVICE_MONTHS} mois de service est requis pour le congé annuel`,
    });
    return;
  }
  
  // Calculate entitled days based on sector and seniority
  let entitledDays = ANNUAL_LEAVE.MIN_DAYS;
  
  if (user.sector === SectorType.PUBLIC) {
    // Public Sector seniority bonuses
    if (yearsOfService >= PUBLIC_SECTOR_BONUSES.TIER_3.minYears) {
      entitledDays = PUBLIC_SECTOR_BONUSES.TIER_3.days; // 25 days
    } else if (yearsOfService > PUBLIC_SECTOR_BONUSES.TIER_1.maxYears) {
      entitledDays = PUBLIC_SECTOR_BONUSES.TIER_2.days; // 20 days
    } else {
      entitledDays = PUBLIC_SECTOR_BONUSES.TIER_1.days; // 15 days
    }
  }
  
  // Check balance
  if (requestedDays > availableDays) {
    errors.push({
      code: 'INSUFFICIENT_BALANCE',
      messageEn: `Insufficient annual leave balance. Available: ${availableDays} days, Requested: ${requestedDays} days`,
      messageFr: `Solde de congé annuel insuffisant. Disponible: ${availableDays} jours, Demandé: ${requestedDays} jours`,
    });
  }
  
  // Warning about non-cumulative nature
  if (!balance?.forceMajeureActive && balance && balance.carriedOverDays > 0) {
    warnings.push({
      code: 'NON_CUMULATIVE_WARNING',
      messageEn: 'Annual leave is non-cumulative. Unused days will be forfeited at year end unless Force Majeure is approved.',
      messageFr: 'Le congé annuel est non cumulatif. Les jours non utilisés seront perdus à la fin de l\'année sauf si Force Majeure est approuvée.',
    });
  }
}

// ============================================================================
// SICK LEAVE VALIDATION
// Congé Maladie
// ============================================================================

function validateSickLeave(
  monthsOfService: number,
  requestedDays: number,
  availableDays: number,
  errors: EligibilityError[],
  warnings: EligibilityWarning[],
  requiredDocuments: string[]
): void {
  const { SICK_LEAVE } = HAITIAN_LABOR_CODE;
  
  // Medical certificate required for sick leave over 3 days
  if (requestedDays > 3) {
    requiredDocuments.push('MEDICAL_CERTIFICATE');
    warnings.push({
      code: 'MEDICAL_CERT_REQUIRED',
      messageEn: 'A medical certificate is required for sick leave exceeding 3 days. Please submit upon return to work.',
      messageFr: 'Un certificat médical est requis pour un congé maladie de plus de 3 jours. Veuillez le soumettre à votre retour au travail.',
    });
  }
  
  // Pro-rate if less than 1 year of service
  let maxDays = SICK_LEAVE.DAYS_PER_YEAR;
  if (monthsOfService < 12) {
    maxDays = Math.floor((SICK_LEAVE.DAYS_PER_YEAR / 12) * monthsOfService);
    warnings.push({
      code: 'PRORATED_SICK_LEAVE',
      messageEn: `Sick leave is pro-rated for service less than 1 year. Your allowance: ${maxDays} days`,
      messageFr: `Le congé maladie est calculé au prorata pour moins d'1 an de service. Votre allocation: ${maxDays} jours`,
    });
  }
  
  // Check balance
  if (requestedDays > availableDays) {
    errors.push({
      code: 'INSUFFICIENT_SICK_LEAVE',
      messageEn: `Insufficient sick leave balance. Available: ${availableDays} days, Requested: ${requestedDays} days`,
      messageFr: `Solde de congé maladie insuffisant. Disponible: ${availableDays} jours, Demandé: ${requestedDays} jours`,
    });
  }
}

// ============================================================================
// MATERNITY LEAVE VALIDATION
// Congé Maternité - 12 semaines
// ============================================================================

function validateMaternityLeave(
  user: User,
  startDate: Date,
  expectedDueDate: Date | undefined,
  errors: EligibilityError[],
  warnings: EligibilityWarning[],
  requiredDocuments: string[]
): void {
  const { MATERNITY_LEAVE } = HAITIAN_LABOR_CODE;
  
  // Check gender eligibility
  if (user.gender !== 'FEMALE') {
    errors.push({
      code: 'MATERNITY_GENDER_RESTRICTION',
      messageEn: 'Maternity leave is only available for female employees',
      messageFr: 'Le congé maternité est réservé aux employées de sexe féminin',
    });
    return;
  }
  
  // Due date is required
  if (!expectedDueDate) {
    errors.push({
      code: 'DUE_DATE_REQUIRED',
      messageEn: 'Expected due date is required for maternity leave',
      messageFr: 'La date d\'accouchement prévue est requise pour le congé maternité',
    });
    return;
  }
  
  // Maternity leave must start at least 4 weeks before due date
  const fourWeeksBeforeDue = addWeeks(new Date(expectedDueDate), -MATERNITY_LEAVE.WEEKS_BEFORE_DUE_DATE);
  
  if (isBefore(fourWeeksBeforeDue, startDate)) {
    errors.push({
      code: 'MATERNITY_START_TOO_LATE',
      messageEn: `Maternity leave must start at least ${MATERNITY_LEAVE.WEEKS_BEFORE_DUE_DATE} weeks before the due date`,
      messageFr: `Le congé maternité doit commencer au moins ${MATERNITY_LEAVE.WEEKS_BEFORE_DUE_DATE} semaines avant la date d'accouchement`,
    });
  }
  
  // Required documents
  requiredDocuments.push('MEDICAL_CERTIFICATE');
  requiredDocuments.push('PREGNANCY_CONFIRMATION');
  
  warnings.push({
    code: 'MATERNITY_DURATION_INFO',
    messageEn: `Total maternity leave duration: ${MATERNITY_LEAVE.TOTAL_WEEKS} weeks`,
    messageFr: `Durée totale du congé maternité: ${MATERNITY_LEAVE.TOTAL_WEEKS} semaines`,
  });
}

// ============================================================================
// PATERNITY LEAVE VALIDATION
// Congé Paternité - Public Sector Only
// ============================================================================

function validatePaternityLeave(
  user: User,
  errors: EligibilityError[],
  warnings: EligibilityWarning[]
): void {
  const { PATERNITY_LEAVE } = HAITIAN_LABOR_CODE;
  
  // Check gender eligibility
  if (user.gender !== 'MALE') {
    errors.push({
      code: 'PATERNITY_GENDER_RESTRICTION',
      messageEn: 'Paternity leave is only available for male employees',
      messageFr: 'Le congé paternité est réservé aux employés de sexe masculin',
    });
    return;
  }
  
  // Private sector restriction
  if (user.sector === SectorType.PRIVATE) {
    errors.push({
      code: 'PATERNITY_PRIVATE_SECTOR_NOT_AVAILABLE',
      messageEn: 'Paternity leave is not available in the private sector under current Haitian labor law',
      messageFr: 'Le congé paternité n\'est pas disponible dans le secteur privé selon la législation haïtienne actuelle',
    });
    return;
  }
  
  // Public sector - 5 days available
  warnings.push({
    code: 'PATERNITY_PUBLIC_SECTOR_INFO',
    messageEn: `Public sector employees are entitled to ${PATERNITY_LEAVE.PUBLIC_SECTOR_DAYS} days of paternity leave`,
    messageFr: `Les fonctionnaires ont droit à ${PATERNITY_LEAVE.PUBLIC_SECTOR_DAYS} jours de congé paternité`,
  });
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Calculate years of service from hire date
 */
export function calculateYearsOfService(hireDate: Date): number {
  return differenceInYears(new Date(), new Date(hireDate));
}

/**
 * Calculate months of service from hire date
 */
export function calculateMonthsOfService(hireDate: Date): number {
  return differenceInMonths(new Date(), new Date(hireDate));
}

/**
 * Calculate business days between two dates (excluding weekends)
 * TODO: Also exclude Haitian public holidays
 */
export function calculateBusinessDays(
  startDate: Date,
  endDate: Date,
  isHalfDayStart: boolean = false,
  isHalfDayEnd: boolean = false
): number {
  let count = 0;
  const current = new Date(startDate);
  
  while (current <= endDate) {
    const dayOfWeek = current.getDay();
    // Exclude Saturday (6) and Sunday (0)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  
  // Adjust for half days
  if (isHalfDayStart) count -= 0.5;
  if (isHalfDayEnd) count -= 0.5;
  
  return Math.max(count, 0);
}

/**
 * Calculate annual leave entitlement based on sector and seniority
 */
export function calculateAnnualLeaveEntitlement(
  sector: SectorType,
  yearsOfService: number
): number {
  const { ANNUAL_LEAVE, PUBLIC_SECTOR_BONUSES } = HAITIAN_LABOR_CODE;
  
  if (sector === SectorType.PRIVATE) {
    return ANNUAL_LEAVE.MIN_DAYS;
  }
  
  // Public Sector
  if (yearsOfService >= PUBLIC_SECTOR_BONUSES.TIER_3.minYears) {
    return PUBLIC_SECTOR_BONUSES.TIER_3.days; // 25 days
  } else if (yearsOfService > PUBLIC_SECTOR_BONUSES.TIER_1.maxYears) {
    return PUBLIC_SECTOR_BONUSES.TIER_2.days; // 20 days
  } else {
    return PUBLIC_SECTOR_BONUSES.TIER_1.days; // 15 days
  }
}

/**
 * Check if user is eligible for specific leave type
 */
export function isLeaveTypeAvailable(
  leaveType: LeaveType,
  user: User
): { available: boolean; reason?: string } {
  switch (leaveType) {
    case LeaveType.PATERNITY:
      if (user.gender !== 'MALE') {
        return { available: false, reason: 'GENDER_RESTRICTION' };
      }
      if (user.sector === SectorType.PRIVATE) {
        return { available: false, reason: 'PRIVATE_SECTOR_NOT_AVAILABLE' };
      }
      return { available: true };
      
    case LeaveType.MATERNITY:
      if (user.gender !== 'FEMALE') {
        return { available: false, reason: 'GENDER_RESTRICTION' };
      }
      return { available: true };
      
    default:
      return { available: true };
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  calculateLeaveEligibility,
  calculateYearsOfService,
  calculateMonthsOfService,
  calculateBusinessDays,
  calculateAnnualLeaveEntitlement,
  isLeaveTypeAvailable,
  HAITIAN_LABOR_CODE,
};
