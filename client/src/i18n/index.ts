// ============================================================================
// i18n CONFIGURATION - Leave Management Application
// Bilingual Support: French (fr) / English (en)
// ============================================================================

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { fr } from './locales/fr';
import { en } from './locales/en';

// ============================================================================
// RESOURCES
// ============================================================================

const resources = {
  fr: {
    translation: fr,
  },
  en: {
    translation: en,
  },
};

// ============================================================================
// INITIALIZATION
// ============================================================================

i18n
  .use(initReactI18next)
  .init({
    resources,
    
    // Default language (French for Haiti)
    lng: localStorage.getItem('language') || 'fr',
    
    // Fallback language
    fallbackLng: 'fr',
    
    // Namespaces
    defaultNS: 'translation',
    
    // Interpolation settings
    interpolation: {
      escapeValue: false, // React already escapes
      formatSeparator: ',',
    },
    
    // React settings
    react: {
      useSuspense: false,
    },
    
    // Debug mode (disable in production)
    debug: process.env.NODE_ENV === 'development',
  });

// ============================================================================
// LANGUAGE CHANGE HANDLER
// ============================================================================

export const changeLanguage = async (language: 'fr' | 'en'): Promise<void> => {
  await i18n.changeLanguage(language);
  localStorage.setItem('language', language);
  
  // Update HTML lang attribute
  document.documentElement.lang = language;
};

// ============================================================================
// LANGUAGE DETECTION
// ============================================================================

export const getCurrentLanguage = (): 'fr' | 'en' => {
  return (i18n.language as 'fr' | 'en') || 'fr';
};

export const isCurrentLanguageFrench = (): boolean => {
  return getCurrentLanguage() === 'fr';
};

// ============================================================================
// EXPORT
// ============================================================================

export default i18n;
export { resources };
