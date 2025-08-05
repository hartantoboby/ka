import { useLangStore } from '~/stores/lang'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'

export function useLanguage() {
  const langStore = useLangStore()

  console.log("langStore", langStore)
  const { locale, setLocale } = useI18n()
  const { locale: selectedLang } = storeToRefs(langStore) // make it reactive

  const changeLanguage = async (lang: 'en' | 'id') => {
    await setLocale(lang)
    langStore.setLocale(lang)
  }

  return {
    selectedLang,
    changeLanguage,
  }
}
