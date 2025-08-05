<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth' // Adjust based on your store
import { useCookie } from '#app'

const router = useRouter()
const auth = useAuthStore()

// Clear token from Pinia store (if you store it there)
auth.logout?.() // Optional, if you defined logout in your store

// Remove token cookie
// const token = useCookie('token')
// token.value = null

// Redirect to login
router.replace('/login')
</script>

<template>
  <div class="text-center mt-20 text-gray-600">
    Logging out...
  </div>
</template>
