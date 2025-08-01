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
        })

        this.name = response.name
        this.token = response.id
        this.refreshToken = response.refreshtoken

        // Persist token + user
        localStorage.setItem('auth_token', this.token)
        localStorage.setItem('auth_refresh_token', this.refreshToken)
        localStorage.setItem('auth_name', this.name)

        return true
      } catch (error) {
        console.error('Login failed', error)
        return false
      }
    },

    logout() {
      this.token = null
      this.refreshToken = null
      this.name = null
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_refresh_token')
      localStorage.removeItem('auth_name')
    },

    restore() {
      const savedToken = localStorage.getItem('auth_token')
      const savedRefreshToken = localStorage.getItem('auth_refresh_token')
      const savedName = localStorage.getItem('auth_name')

      if (savedToken && savedRefreshToken && savedName) {
        this.token = savedToken
        this.refreshToken = savedRefreshToken
        this.name = savedName
      }
    },
  },
})
