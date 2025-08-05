<template>
  <div class="p-4">
    This is dashboard
  </div>
</template>

<script setup>
import { useAuthStore } from '~/stores/auth'
const auth = useAuthStore()
</script>
