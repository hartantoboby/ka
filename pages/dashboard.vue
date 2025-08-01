<template>
  <div class="p-4">
    <h1 class="text-xl font-bold">Dashboard</h1>
    <p>Welcome, {{ auth.user?.email }}</p>
    <Button @click="auth.logout(); navigateTo('/login')">Logout</Button>
  </div>
</template>

<script setup>
import { useAuthStore } from '~/stores/auth'
const auth = useAuthStore()
</script>
