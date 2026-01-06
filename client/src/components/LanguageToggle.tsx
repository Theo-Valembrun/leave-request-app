// ============================================================================
// LANGUAGE TOGGLE COMPONENT
// French/English Toggle with Flag Icons
// ============================================================================

import React from 'react';
import { useTranslation } from 'react-i18next';
import { LanguageIcon } from '@heroicons/react/24/outline';
import { usePreferencesStore } from '../../store';
import { Language } from '../../../shared/types';
import { changeLanguage } from '../../i18n';

// ============================================================================
// LANGUAGE TOGGLE BUTTON
// ============================================================================

interface LanguageToggleProps {
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({
  showLabel = false,
  size = 'md',
}) => {
  const { t } = useTranslation();
  const { language, toggleLanguage } = usePreferencesStore();
  
  const handleToggle = async () => {
    const newLang = language === Language.FR ? Language.EN : Language.FR;
    await changeLanguage(newLang);
    toggleLanguage();
  };
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2',
  };
  
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleToggle}
        className={`
          ${sizeClasses[size]}
          flex items-center gap-2
          rounded-lg
          bg-gray-100 dark:bg-gray-700
          hover:bg-gray-200 dark:hover:bg-gray-600
          text-gray-700 dark:text-gray-200
          font-medium
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
          dark:focus:ring-offset-gray-900
        `}
        title={language === Language.FR ? 'Switch to English' : 'Passer au Français'}
        aria-label={language === Language.FR ? 'Switch to English' : 'Passer au Français'}
      >
        <span className="font-bold">
          {language === Language.FR ? '🇫🇷' : '🇬🇧'}
        </span>
        <span>{language === Language.FR ? 'FR' : 'EN'}</span>
      </button>
      
      {showLabel && (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {language === Language.FR ? t('settings.french') : t('settings.english')}
        </span>
      )}
    </div>
  );
};

// ============================================================================
// LANGUAGE SWITCH (Alternative Design)
// ============================================================================

export const LanguageSwitch: React.FC = () => {
  const { t } = useTranslation();
  const { language, setLanguage } = usePreferencesStore();
  
  const handleChange = async (lang: Language) => {
    await changeLanguage(lang);
    setLanguage(lang);
  };
  
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <LanguageIcon className="w-5 h-5 text-primary-500" />
        <div>
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {t('settings.language')}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {language === Language.FR ? 'Français' : 'English'}
          </p>
        </div>
      </div>
      
      <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
        <button
          onClick={() => handleChange(Language.FR)}
          className={`
            px-3 py-1 text-sm font-medium rounded-md
            transition-all duration-200
            ${language === Language.FR
              ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }
          `}
        >
          🇫🇷 FR
        </button>
        <button
          onClick={() => handleChange(Language.EN)}
          className={`
            px-3 py-1 text-sm font-medium rounded-md
            transition-all duration-200
            ${language === Language.EN
              ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }
          `}
        >
          🇬🇧 EN
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// LANGUAGE SELECTOR (Radio Group)
// ============================================================================

export const LanguageSelector: React.FC = () => {
  const { t } = useTranslation();
  const { language, setLanguage } = usePreferencesStore();
  
  const handleChange = async (lang: Language) => {
    await changeLanguage(lang);
    setLanguage(lang);
  };
  
  const options = [
    {
      value: Language.FR,
      label: 'Français',
      flag: '🇫🇷',
      description: 'Interface en français',
    },
    {
      value: Language.EN,
      label: 'English',
      flag: '🇬🇧',
      description: 'English interface',
    },
  ];
  
  return (
    <div className="space-y-3">
      <label className="form-label">{t('settings.language')}</label>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
        {t('settings.languageDescription')}
      </p>
      
      <div className="grid grid-cols-2 gap-3">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => handleChange(option.value)}
            className={`
              flex flex-col items-center p-4 rounded-xl border-2
              transition-all duration-200
              ${language === option.value
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }
            `}
          >
            <span className="text-3xl mb-2">{option.flag}</span>
            <span
              className={`
                font-medium
                ${language === option.value
                  ? 'text-primary-700 dark:text-primary-400'
                  : 'text-gray-700 dark:text-gray-300'
                }
              `}
            >
              {option.label}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {option.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// LANGUAGE DROPDOWN (For Header)
// ============================================================================

export const LanguageDropdown: React.FC = () => {
  const { language, setLanguage } = usePreferencesStore();
  const [isOpen, setIsOpen] = React.useState(false);
  
  const handleChange = async (lang: Language) => {
    await changeLanguage(lang);
    setLanguage(lang);
    setIsOpen(false);
  };
  
  const languages = [
    { value: Language.FR, label: 'Français', flag: '🇫🇷' },
    { value: Language.EN, label: 'English', flag: '🇬🇧' },
  ];
  
  const currentLang = languages.find((l) => l.value === language) || languages[0];
  
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="
          flex items-center gap-2 px-3 py-2 rounded-lg
          bg-gray-100 dark:bg-gray-700
          hover:bg-gray-200 dark:hover:bg-gray-600
          text-gray-700 dark:text-gray-200
          transition-all duration-200
        "
      >
        <span>{currentLang.flag}</span>
        <span className="text-sm font-medium">{currentLang.value.toUpperCase()}</span>
        <svg
          className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="
            absolute right-0 mt-2 w-40 py-2 z-20
            bg-white dark:bg-gray-800
            rounded-lg shadow-lg
            border border-gray-200 dark:border-gray-700
          ">
            {languages.map((lang) => (
              <button
                key={lang.value}
                onClick={() => handleChange(lang.value)}
                className={`
                  w-full flex items-center gap-3 px-4 py-2 text-left
                  hover:bg-gray-100 dark:hover:bg-gray-700
                  transition-colors duration-150
                  ${language === lang.value
                    ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                    : 'text-gray-700 dark:text-gray-200'
                  }
                `}
              >
                <span>{lang.flag}</span>
                <span className="text-sm">{lang.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default LanguageToggle;
