// stores/auth.ts
import { defineStore } from 'pinia'
import { useApi } from '../lib/api'

interface User {
  email: string
  // Add more fields if your Go API returns them
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    name: null as string | null,
    token: null as string | null,
    refreshToken: null as string | null,
  }),

  actions: {
    async login(email: string, password: string): Promise<boolean> {
      try {
        const api = useApi()
        const response = await api<{ id: string; refreshtoken: string; name: string; }>(`/login`, {
          method: 'POST',
          body: { email, password },
          auth: false,
        })

        this.name = response.name
        this.token = response.id
        this.refreshToken = response.refreshtoken

        return true
      } catch (error) {
        console.error('Login failed', error)
        return false
      }
    },

    logout() {
      console.log("auth logout")
      this.token = null
      this.refreshToken = null
      this.name = null
    },
  },
  persist: true
})
