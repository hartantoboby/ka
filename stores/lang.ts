import { defineStore } from 'pinia'

export const useLangStore = defineStore('lang', {
  state: () => ({
    locale: 'en' as 'en' | 'id',
  }),
  actions: {
    setLocale(newLocale: 'en' | 'id') {
        this.locale = newLocale
    }
  },
  persist: true,
})
