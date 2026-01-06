/**
 * Leave Calculation Utilities
 * Handles calculation of leave days excluding public holidays
 * according to Haitian Labor Code (Code du Travail)
 */

import type { Holiday } from '@/pages/AdminPanel';

/**
 * Check if a date is a public holiday
 * @param date - The date to check
 * @param holidays - List of public holidays
 * @returns true if the date is a holiday
 */
export function isHoliday(date: Date, holidays: Holiday[]): boolean {
  const dateStr = formatDateString(date);
  const monthDay = dateStr.substring(5); // MM-DD format
  
  return holidays.some((holiday) => {
    if (!holiday.isActive) return false;
    
    if (holiday.isRecurring) {
      // For recurring holidays, compare only month-day
      return holiday.date === monthDay;
    } else {
      // For non-recurring, compare full date
      return holiday.date === dateStr;
    }
  });
}

/**
 * Check if a date is a weekend (Saturday or Sunday)
 * @param date - The date to check
 * @returns true if it's a weekend
 */
export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6; // Sunday = 0, Saturday = 6
}

/**
 * Format a Date object to YYYY-MM-DD string
 */
export function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculate the number of working days between two dates,
 * excluding weekends and public holidays
 * 
 * According to Haitian Labor Code:
 * - Les jours fériés légaux ne sont pas décomptés des congés payés
 * - Weekends are also typically not counted
 * 
 * @param startDate - Start date of leave
 * @param endDate - End date of leave
 * @param holidays - List of public holidays
 * @param excludeWeekends - Whether to exclude weekends (default: true)
 * @returns Number of working leave days
 */
export function calculateLeaveDays(
  startDate: Date,
  endDate: Date,
  holidays: Holiday[],
  excludeWeekends: boolean = true
): number {
  let count = 0;
  const current = new Date(startDate);
  
  while (current <= endDate) {
    const isWeekendDay = isWeekend(current);
    const isHolidayDay = isHoliday(current, holidays);
    
    // Count the day only if it's a working day
    if (excludeWeekends) {
      // Exclude both weekends and holidays
      if (!isWeekendDay && !isHolidayDay) {
        count++;
      }
    } else {
      // Only exclude holidays, include weekends
      if (!isHolidayDay) {
        count++;
      }
    }
    
    // Move to next day
    current.setDate(current.getDate() + 1);
  }
  
  return count;
}

/**
 * Get details about each day in a leave period
 * Useful for showing breakdown of leave calculation
 * 
 * @param startDate - Start date of leave
 * @param endDate - End date of leave
 * @param holidays - List of public holidays
 * @returns Array of day details
 */
export function getLeaveDayBreakdown(
  startDate: Date,
  endDate: Date,
  holidays: Holiday[]
): {
  date: Date;
  dateStr: string;
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName?: string;
  isCounted: boolean;
}[] {
  const days: {
    date: Date;
    dateStr: string;
    isWeekend: boolean;
    isHoliday: boolean;
    holidayName?: string;
    isCounted: boolean;
  }[] = [];
  
  const current = new Date(startDate);
  
  while (current <= endDate) {
    const dateStr = formatDateString(current);
    const monthDay = dateStr.substring(5);
    const isWeekendDay = isWeekend(current);
    
    // Find if it's a holiday and get the name
    const matchingHoliday = holidays.find((h) => {
      if (!h.isActive) return false;
      return h.isRecurring ? h.date === monthDay : h.date === dateStr;
    });
    
    const isHolidayDay = !!matchingHoliday;
    
    days.push({
      date: new Date(current),
      dateStr,
      isWeekend: isWeekendDay,
      isHoliday: isHolidayDay,
      holidayName: matchingHoliday?.name,
      isCounted: !isWeekendDay && !isHolidayDay,
    });
    
    current.setDate(current.getDate() + 1);
  }
  
  return days;
}

/**
 * Calculate remaining leave balance after a request
 * 
 * @param currentBalance - Current leave balance
 * @param requestedDays - Number of days requested
 * @param startDate - Start date of leave
 * @param endDate - End date of leave
 * @param holidays - List of public holidays
 * @returns Object with calculation details
 */
export function calculateLeaveBalance(
  currentBalance: number,
  requestedDays: number,
  startDate: Date,
  endDate: Date,
  holidays: Holiday[]
): {
  totalCalendarDays: number;
  workingDays: number;
  weekendDays: number;
  holidayDays: number;
  deductedDays: number;
  remainingBalance: number;
  isValid: boolean;
  message?: string;
} {
  const breakdown = getLeaveDayBreakdown(startDate, endDate, holidays);
  
  const totalCalendarDays = breakdown.length;
  const weekendDays = breakdown.filter((d) => d.isWeekend && !d.isHoliday).length;
  const holidayDays = breakdown.filter((d) => d.isHoliday).length;
  const workingDays = breakdown.filter((d) => d.isCounted).length;
  
  const deductedDays = workingDays;
  const remainingBalance = currentBalance - deductedDays;
  const isValid = remainingBalance >= 0;
  
  let message: string | undefined;
  if (!isValid) {
    message = `Solde insuffisant. Vous avez ${currentBalance} jours disponibles mais la demande nécessite ${deductedDays} jours ouvrables.`;
  }
  
  return {
    totalCalendarDays,
    workingDays,
    weekendDays,
    holidayDays,
    deductedDays,
    remainingBalance,
    isValid,
    message,
  };
}

/**
 * Get all holidays for a specific year
 * Converts recurring holidays to full dates for that year
 * 
 * @param holidays - List of all holidays
 * @param year - The year to get holidays for
 * @returns Array of holidays with full dates
 */
export function getHolidaysForYear(holidays: Holiday[], year: number): Holiday[] {
  return holidays
    .filter((h) => {
      if (!h.isActive) return false;
      if (h.isRecurring) return true;
      return h.year === year;
    })
    .map((h) => {
      if (h.isRecurring) {
        return {
          ...h,
          date: `${year}-${h.date}`,
          year,
        };
      }
      return h;
    });
}
