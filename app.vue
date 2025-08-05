<script setup>
import { ref, onMounted } from 'vue';
import { useLangStore } from '@/stores/lang'
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
const langStore = useLangStore()

watch(
  () => langStore.locale,
  (val) => {
    locale.value = val
  },
  { immediate: true }
)

const isLoading = ref(true);

onMounted(async () => {
  // ⏳ Wait until persisted state is ready
  if (!langStore.locale) {
    langStore.locale = 'en' // fallback default
  }

  locale.value = langStore.locale

  // Optional: watch for changes
  watch(() => langStore.locale, (val) => {
    locale.value = val
  })

  console.log("store locale", langStore.locale)

  // Simulate a small delay to ensure smooth loading
  setTimeout(() => {
    isLoading.value = false;
  }, 1000);
});

const { finalizePendingLocaleChange } = useI18n()

const onBeforeEnter = async () => {
  await finalizePendingLocaleChange()
}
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
        <NuxtPage :transition="{
            name: 'my',
            mode: 'out-in',
            onBeforeEnter
          }"
        />
      </div>
    </div>
  </NuxtLayout>
</template>
