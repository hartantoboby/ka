<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseForm from '@/components/BaseForm.vue'
import { useScriptTemplates } from '@/composables/useScriptTemplates'
import { useScriptTemplateColumns } from '@/components/fieldConfigs/scriptTemplate'

const route = useRoute()
const router = useRouter()
const id = route.params.id as string

const { getTemplateById, updateTemplate, uploadFile } = useScriptTemplates()

// Columns metadata
const columns = useScriptTemplateColumns()

// Generate fields from columns meta
const fields = columns
  .filter(col => col.meta && 'form' in col.meta)
  .map(col => {
    const form = (col.meta as { form: any }).form;
    return {
      name: col.id ?? '', // Add null coalescing operator here
      label: form?.label || col.header,
      type: form?.inputType as 'text' | 'number' | 'file' | 'select' | 'radio',
      required: form?.required || false,
      options: form?.options,
      placeholder: form?.placeholder
    }
  })

const initial = ref<Record<string, any>>({})

onMounted(async () => {
  const template = await getTemplateById(id)
  if (template) {
    // Map boolean to string for radios
    initial.value = {
      ...template,
      uniqueByUnit: template.uniqueByUnit ? 'true' : 'false'
    }
  }
})

async function handleSubmit(values: Record<string, any>) {
  let fileUrl: string | null = null
  if (values.url instanceof File) {
    fileUrl = await uploadFile(values.url)
  }
  const payload = {
    ...values,
    url: fileUrl || '',
    uniqueByUnit: values.uniqueByUnit === 'true'
  }
  await updateTemplate(id, payload)
  router.push('/script-template')
}
</script>

<template>
  <div class="max-w-xl mx-auto mt-8">
    <h1 class="text-xl font-bold mb-4">Edit Script Template</h1>
    <BaseForm v-if="Object.keys(initial).length" :initial="initial" :fields="fields" :onSubmit="handleSubmit" />
  </div>
</template>
