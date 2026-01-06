// ============================================================================
// THEME TOGGLE COMPONENT
// Dark/Light Mode Switch with System Preference Detection
// ============================================================================

import React from 'react';
import { useTranslation } from 'react-i18next';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { usePreferencesStore } from '../../store';
import { Theme } from '../../../shared/types';

// ============================================================================
// THEME TOGGLE BUTTON
// ============================================================================

interface ThemeToggleProps {
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  showLabel = false,
  size = 'md',
}) => {
  const { t } = useTranslation();
  const { theme, toggleTheme } = usePreferencesStore();
  
  const isDark = theme === Theme.DARK;
  
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };
  
  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };
  
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={toggleTheme}
        className={`
          ${sizeClasses[size]}
          flex items-center justify-center
          rounded-lg
          bg-gray-100 dark:bg-gray-700
          hover:bg-gray-200 dark:hover:bg-gray-600
          text-gray-600 dark:text-gray-300
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
          dark:focus:ring-offset-gray-900
        `}
        title={isDark ? t('settings.lightMode') : t('settings.darkMode')}
        aria-label={isDark ? t('settings.lightMode') : t('settings.darkMode')}
      >
        {isDark ? (
          <SunIcon className={iconSizes[size]} />
        ) : (
          <MoonIcon className={iconSizes[size]} />
        )}
      </button>
      
      {showLabel && (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {isDark ? t('settings.lightMode') : t('settings.darkMode')}
        </span>
      )}
    </div>
  );
};

// ============================================================================
// THEME TOGGLE SWITCH (Alternative Design)
// ============================================================================

export const ThemeSwitch: React.FC = () => {
  const { t } = useTranslation();
  const { theme, toggleTheme } = usePreferencesStore();
  
  const isDark = theme === Theme.DARK;
  
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        {isDark ? (
          <MoonIcon className="w-5 h-5 text-primary-500" />
        ) : (
          <SunIcon className="w-5 h-5 text-warning-500" />
        )}
        <div>
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {t('settings.theme')}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {isDark ? t('settings.darkMode') : t('settings.lightMode')}
          </p>
        </div>
      </div>
      
      <button
        onClick={toggleTheme}
        className={`
          relative inline-flex h-6 w-11 items-center rounded-full
          transition-colors duration-200 ease-in-out
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
          dark:focus:ring-offset-gray-900
          ${isDark ? 'bg-primary-600' : 'bg-gray-200'}
        `}
        role="switch"
        aria-checked={isDark}
        aria-label={t('settings.theme')}
      >
        <span
          className={`
            inline-block h-4 w-4 transform rounded-full
            bg-white shadow-sm
            transition-transform duration-200 ease-in-out
            ${isDark ? 'translate-x-6' : 'translate-x-1'}
          `}
        />
      </button>
    </div>
  );
};

// ============================================================================
// THEME SELECTOR (Radio Group)
// ============================================================================

export const ThemeSelector: React.FC = () => {
  const { t } = useTranslation();
  const { theme, setTheme } = usePreferencesStore();
  
  const options = [
    {
      value: Theme.LIGHT,
      label: t('settings.lightMode'),
      icon: SunIcon,
      description: 'White background, dark text',
    },
    {
      value: Theme.DARK,
      label: t('settings.darkMode'),
      icon: MoonIcon,
      description: 'Dark background, light text',
    },
  ];
  
  return (
    <div className="space-y-3">
      <label className="form-label">{t('settings.theme')}</label>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
        {t('settings.themeDescription')}
      </p>
      
      <div className="grid grid-cols-2 gap-3">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => setTheme(option.value)}
            className={`
              flex flex-col items-center p-4 rounded-xl border-2
              transition-all duration-200
              ${theme === option.value
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }
            `}
          >
            <div
              className={`
                p-3 rounded-lg mb-2
                ${theme === option.value
                  ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }
              `}
            >
              <option.icon className="w-6 h-6" />
            </div>
            <span
              className={`
                font-medium
                ${theme === option.value
                  ? 'text-primary-700 dark:text-primary-400'
                  : 'text-gray-700 dark:text-gray-300'
                }
              `}
            >
              {option.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ThemeToggle;
