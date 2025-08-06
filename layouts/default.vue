<script setup lang="ts">
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AppSidebar from "@/components/AppSidebar.vue"
import { Toaster } from 'vue-sonner'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <SidebarProvider>
    <AppSidebar />
    <main class="w-full p-8">
      <SidebarTrigger />
      <slot />
    </main>
  </SidebarProvider>
  <Toaster position="top-right" richColors/>
</template>
