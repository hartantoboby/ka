<script setup>
import { ref, onMounted } from 'vue';

const isLoading = ref(true);

onMounted(() => {
  // Simulate a small delay to ensure smooth loading
  setTimeout(() => {
    isLoading.value = false;
  }, 1000);
});
</script>

<template>
  <NuxtLayout class="relative">
    <!-- Loading Screen -->
    <div 
      v-if="isLoading" 
      class="fixed inset-0 flex items-center justify-center bg-white z-50"
    >
      <div class="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"></div>
    </div>

    <!-- Main App Content -->
    <div v-else class="justify-content-center flex w-full">
      <div class="page-container w-full">
        <NuxtRouteAnnouncer />
        <NuxtPage />
      </div>
    </div>
  </NuxtLayout>
</template>
