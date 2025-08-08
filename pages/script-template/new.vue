<script setup lang="ts">
import ScriptTemplateForm from '@/components/scriptTemplates/ScriptTemplateForm.vue'
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="max-w-xl mx-auto mt-8">
    <h1 class="text-xl font-bold mb-4">{{ $t('add_new') + ' ' + $t('script_template') }}</h1>
    <ScriptTemplateForm mode="create" @success="router.push('/script-template')" />
  </div>
</template>
