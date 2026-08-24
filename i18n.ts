import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from './src/locales/en.json';
import de from './src/locales/de.json';

// Function to detect the language from AsyncStorage or fallback to device language
const languageDetector: any = {
  type: 'languageDetector',
  async: true,
  detect: async (callback: any) => {
    try {
      const savedDataJSON = await AsyncStorage.getItem('language');
      if (savedDataJSON) {
        const lng = JSON.parse(savedDataJSON);
        return callback(lng); // Use saved language
      } else {
        // Fallback to device language if no saved language found
        const locales = RNLocalize.getLocales();
        const deviceLanguage = locales[0]?.languageTag; // e.g., "en-US", "de-DE"

        // Check if the device language is supported
        const supportedLanguages = ['en', 'de']; // List of supported languages
        const defaultLanguage = supportedLanguages.includes(deviceLanguage) ? deviceLanguage : 'de';

        return callback(defaultLanguage); // Use German as default if device language is unsupported
      }
    } catch (error) {
      console.error('Error fetching language from AsyncStorage', error);
      return callback('de'); // Default to German in case of error
    }
  },
  init: () => {},
  cacheUserLanguage: async (lng: any) => {
    try {
      await AsyncStorage.setItem('language', JSON.stringify(lng));
    } catch (error) {
      console.error('Error saving language to AsyncStorage', error);
    }
  },
};

// Initialize i18n
i18n
  .use(languageDetector) // Use the custom language detector
  .use(initReactI18next) // Connect i18n to React
  .init({
    compatibilityJSON: 'v3', // For older environments that don't support Intl
    resources: {
      en: { translation: en },
      de: { translation: de },
    },
    fallbackLng: 'de', // Fallback language to German
    interpolation: {
      escapeValue: false, // React already safe from XSS
    },
    react: {
      useSuspense: false, // Disable suspense to avoid loading issues
    },
  });

export default i18n;
