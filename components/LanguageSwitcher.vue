<template>
  <Select v-model="selectedLang">
    <SelectTrigger class="w-[140px]">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="en">🇺🇸 English</SelectItem>
      <SelectItem value="id">🇮🇩 Indonesia</SelectItem>
    </SelectContent>
  </Select>
</template>

<script setup lang="ts">
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLangStore } from '~/stores/lang'
import { storeToRefs } from 'pinia'

const { setLocale } = useI18n()
const langStore = useLangStore()

// ✅ make the store reactive
const { locale: selectedLang } = storeToRefs(langStore)

// ✅ automatically watch and persist changes
watch(selectedLang, async (lang) => {
  await setLocale(lang)
})
</script>
