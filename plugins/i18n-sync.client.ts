import { useLangStore } from '~/stores/lang'

export default defineNuxtPlugin((nuxtApp) => {
  const localeStore = useLangStore()
  const i18n: any = nuxtApp.$i18n

  i18n.locale.value = localeStore.locale

  // Optional: keep in sync
  watch(() => localeStore.locale, (val) => {
    i18n.locale.value = val
  })
})
