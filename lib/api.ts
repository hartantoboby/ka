// utils/api.ts
export const useApi = () => {
  const config = useRuntimeConfig()
  const baseUrl = config.public.apiBase

  return async <T>(path: string, options?: any): Promise<T> => {
    return await $fetch<T>(`${baseUrl}${path}`, options)
  }
}
