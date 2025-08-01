<script setup>
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()
definePageMeta({ middleware: ['auth'] })

if (auth.token) {
  navigateTo('/dashboard')
} else {
  navigateTo('/login')
}
</script>
