import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import gu from './gu.json'

const LANG_KEY = 'app_language'
const savedLang = localStorage.getItem(LANG_KEY)
const initialLang = savedLang === 'en' || savedLang === 'gu' ? savedLang : 'gu'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    gu: { translation: gu },
  },
  lng: initialLang,
  fallbackLng: 'gu',
  interpolation: { escapeValue: false },
})

export default i18n
