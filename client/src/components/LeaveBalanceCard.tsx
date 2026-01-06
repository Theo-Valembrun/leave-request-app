// ============================================================================
// LEAVE BALANCE CARD COMPONENT
// Display user's leave balance by type
// ============================================================================

import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  CalendarDaysIcon,
  HeartIcon,
  UserGroupIcon,
  GiftIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { LeaveType, LeaveBalanceSummary, SectorType } from '../../../shared/types';
import { usePreferencesStore, useAuthStore } from '@/stores';

// ============================================================================
// TYPES
// ============================================================================

interface LeaveBalanceCardProps {
  balances: LeaveBalanceSummary[];
  year?: number;
  showAllTypes?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export const LeaveBalanceCard: React.FC<LeaveBalanceCardProps> = ({
  balances,
  year = new Date().getFullYear(),
  showAllTypes = false,
}) => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  
  // -------------------------------------------------------------------------
  // LEAVE TYPE CONFIG
  // -------------------------------------------------------------------------
  
  const getLeaveTypeConfig = (type: LeaveType) => {
    const configs: Record<LeaveType, { icon: React.ComponentType<{ className?: string }>; color: string; bgColor: string }> = {
      [LeaveType.ANNUAL]: {
        icon: CalendarDaysIcon,
        color: 'text-primary-600 dark:text-primary-400',
        bgColor: 'bg-primary-100 dark:bg-primary-900/30',
      },
      [LeaveType.SICK]: {
        icon: HeartIcon,
        color: 'text-error-600 dark:text-error-400',
        bgColor: 'bg-error-100 dark:bg-error-900/30',
      },
      [LeaveType.MATERNITY]: {
        icon: UserGroupIcon,
        color: 'text-pink-600 dark:text-pink-400',
        bgColor: 'bg-pink-100 dark:bg-pink-900/30',
      },
      [LeaveType.PATERNITY]: {
        icon: UserGroupIcon,
        color: 'text-blue-600 dark:text-blue-400',
        bgColor: 'bg-blue-100 dark:bg-blue-900/30',
      },
      [LeaveType.BEREAVEMENT]: {
        icon: HeartIcon,
        color: 'text-gray-600 dark:text-gray-400',
        bgColor: 'bg-gray-100 dark:bg-gray-700',
      },
      [LeaveType.MARRIAGE]: {
        icon: GiftIcon,
        color: 'text-purple-600 dark:text-purple-400',
        bgColor: 'bg-purple-100 dark:bg-purple-900/30',
      },
      [LeaveType.UNPAID]: {
        icon: CalendarDaysIcon,
        color: 'text-gray-600 dark:text-gray-400',
        bgColor: 'bg-gray-100 dark:bg-gray-700',
      },
      [LeaveType.SPECIAL]: {
        icon: CalendarDaysIcon,
        color: 'text-warning-600 dark:text-warning-400',
        bgColor: 'bg-warning-100 dark:bg-warning-900/30',
      },
    };
    
    return configs[type] || configs[LeaveType.ANNUAL];
  };
  
  // -------------------------------------------------------------------------
  // CALCULATE PERCENTAGE
  // -------------------------------------------------------------------------
  
  const calculatePercentage = (used: number, pending: number, entitled: number, carriedOver: number): number => {
    const total = entitled + carriedOver;
    if (total === 0) return 0;
    const consumed = used + pending;
    return Math.min(100, Math.round((consumed / total) * 100));
  };
  
  // -------------------------------------------------------------------------
  // FILTER BALANCES
  // -------------------------------------------------------------------------
  
  const displayBalances = showAllTypes 
    ? balances 
    : balances.filter((b) => b.entitled > 0 || b.used > 0 || b.pending > 0);
  
  // -------------------------------------------------------------------------
  // RENDER
  // -------------------------------------------------------------------------
  
  return (
    <div className="card">
      <div className="card-header flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {t('balance.title')}
        </h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {t('balance.year')}: {year}
        </span>
      </div>
      
      <div className="card-body">
        {displayBalances.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-4">
            {t('common.noData')}
          </p>
        ) : (
          <div className="space-y-4">
            {displayBalances.map((balance) => {
              const config = getLeaveTypeConfig(balance.leaveType);
              const percentage = calculatePercentage(
                balance.used,
                balance.pending,
                balance.entitled,
                balance.carriedOver
              );
              const isLowBalance = balance.available <= 2 && balance.entitled > 0;
              
              return (
                <div
                  key={balance.leaveType}
                  className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${config.bgColor}`}>
                        <config.icon className={`w-5 h-5 ${config.color}`} />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-gray-100">
                          {t(`leaveTypes.${balance.leaveType}`)}
                        </h4>
                        {/* Public Sector Notice for Paternity */}
                        {balance.leaveType === LeaveType.PATERNITY && user?.sector === SectorType.PUBLIC && (
                          <span className="text-xs text-primary-600 dark:text-primary-400">
                            ({t('user.publicSector')})
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${config.color}`}>
                        {balance.available}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t('balance.available')}
                      </p>
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    {/* Used portion */}
                    <div
                      className="absolute h-full bg-gray-400 dark:bg-gray-500 rounded-full"
                      style={{ width: `${calculatePercentage(balance.used, 0, balance.entitled, balance.carriedOver)}%` }}
                    />
                    {/* Pending portion (on top of used) */}
                    <div
                      className={`absolute h-full ${config.bgColor.replace('100', '300').replace('900/30', '700')} rounded-full opacity-60`}
                      style={{
                        left: `${calculatePercentage(balance.used, 0, balance.entitled, balance.carriedOver)}%`,
                        width: `${calculatePercentage(0, balance.pending, balance.entitled, balance.carriedOver)}%`,
                      }}
                    />
                  </div>
                  
                  {/* Balance Details */}
                  <div className="flex items-center justify-between mt-3 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-4">
                      <span>
                        {t('balance.entitled')}: <strong>{balance.entitled}</strong>
                      </span>
                      {balance.carriedOver > 0 && (
                        <span>
                          {t('balance.carriedOver')}: <strong>{balance.carriedOver}</strong>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <span>
                        {t('balance.used')}: <strong>{balance.used}</strong>
                      </span>
                      {balance.pending > 0 && (
                        <span className="text-warning-600 dark:text-warning-400">
                          {t('balance.pending')}: <strong>{balance.pending}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Low Balance Warning */}
                  {isLowBalance && (
                    <div className="flex items-center gap-2 mt-3 p-2 bg-warning-50 dark:bg-warning-900/20 rounded text-warning-700 dark:text-warning-400 text-xs">
                      <ExclamationTriangleIcon className="w-4 h-4 flex-shrink-0" />
                      <span>{t('balance.lowBalance')}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        
        {/* Legal Notice */}
        <div className="mt-6 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <p className="text-xs text-gray-600 dark:text-gray-400">
            {t('legal.nonCumulative')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LeaveBalanceCard;
