import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enCommon from './locales/en/common.json';
import arCommon from './locales/ar/common.json';

i18n
  // detect user language
  // learn more: https://github.com/i18next/i18next-browser-languageDetector
  .use(LanguageDetector)
  // pass the i18n instance to react-i18next.
  .use(initReactI18next)
  // init i18next
  // for all options read: https://www.i18next.com/overview/configuration-options
  .init({
    debug: true,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    resources: {
      en: {
        common: enCommon
      },
      ar: {
        common: arCommon
      }
    },
    defaultNS: 'common',
  });

// Handle language attribute when language changes (Layout remains LTR as requested)
i18n.on('languageChanged', (lng) => {
  document.documentElement.dir = 'ltr'; // Always force LTR so layout doesn't break
  document.documentElement.lang = lng;
});

export default i18n;
