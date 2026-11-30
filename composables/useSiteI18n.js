import en from '~/locales/en.json'
import zhTW from '~/locales/zh-TW.json'

const DEFAULT_LOCALE = 'en'
const STORAGE_KEY = 'site-locale'
const messages = {
  en,
  'zh-TW': zhTW
}

function resolveLocale (value) {
  if (typeof value !== 'string') { return null }

  const normalized = value.toLowerCase()
  if (normalized.startsWith('zh')) { return 'zh-TW' }
  if (normalized.startsWith('en')) { return 'en' }

  return null
}

export function useSiteI18n () {
  const locale = useState('site-locale', () => DEFAULT_LOCALE)
  const content = computed(() => messages[locale.value] || messages[DEFAULT_LOCALE])

  function setLocale (value) {
    const nextLocale = resolveLocale(value) || DEFAULT_LOCALE
    locale.value = nextLocale

    if (import.meta.client) {
      try {
        localStorage.setItem(STORAGE_KEY, nextLocale)
      } catch {
        // Language switching still works when storage is unavailable.
      }
      document.documentElement.lang = nextLocale
    }
  }

  function initializeLocale () {
    if (!import.meta.client) { return }

    let storedLocale = null
    try {
      storedLocale = resolveLocale(localStorage.getItem(STORAGE_KEY))
    } catch {
      // Fall back to the browser language when storage is unavailable.
    }
    const browserLocale = resolveLocale(navigator.language || navigator.languages?.[0])

    setLocale(storedLocale || browserLocale || DEFAULT_LOCALE)
  }

  return {
    locale: readonly(locale),
    content,
    setLocale,
    initializeLocale
  }
}
