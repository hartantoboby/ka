<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import ScriptTemplateForm from '@/components/scriptTemplates/ScriptTemplateForm.vue'

const route = useRoute()
const router = useRouter()
const id = route.params.id as string
</script>

<template>
  <div class="max-w-xl mx-auto mt-8">
    <h1 class="text-xl font-bold mb-4">{{ $t('edit') + ' ' + $t('script_template') }}</h1>
    <ScriptTemplateForm :id="id" mode="edit" @success="router.push('/script-templates')" />
  </div>
</template>
