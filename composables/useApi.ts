// utils/api.ts
import { useAuthStore } from '@/stores/auth'

export const useApi = () => {
  const config = useRuntimeConfig()
  const baseUrl = config.public.apiBase
  const authStore = useAuthStore()

  return async <T>(path: string, options: any = {}): Promise<T> => {
    const token = authStore.token

    // Only add Authorization header if not disabled and token exists
    if (token && options?.auth !== false) {
      options.headers = {
        ...(options.headers || {}),
        Authorization: `${token}`,
      }
    }

    return await $fetch<T>(`${baseUrl}${path}`, options)
  }
}
