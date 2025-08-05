import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to, from) => {
  const auth = useAuthStore()

  if (import.meta.client && !auth.token && to.path !== '/login') {
    return navigateTo('/login')
  }
})
