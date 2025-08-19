<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseForm from '@/components/BaseForm.vue'
import { useComposable } from '@/composables/useIncomingScript'
import { useIncomingScriptColumns } from '@/components/fieldConfigs/incomingScript'

const router = useRouter()
const { createData, uploadFile } = useComposable()

// Columns metadata
const columns = useIncomingScriptColumns()

// Generate fields from columns meta
const fields = columns
  .filter(col => col.meta && 'form' in col.meta)
  .map(col => {
    const form = (col.meta as { form: any }).form;
    return {
      name: col.id ?? '', // Add null coalescing operator here
      label: (col.meta as { label: string }).label ?? String(col.header),
      type: form?.inputType as 'text' | 'number' | 'file' | 'select' | 'radio',
      required: form?.required || false,
      options: form?.options,
      placeholder: form?.placeholder
    }
  })

console.log('Fields:', fields)

// Initial empty form
const initial = ref(
  fields.reduce((acc, f) => {
    acc[f.name!] = f.type === 'radio' ? 'false' : ''
    return acc
  }, {} as Record<string, any>)
)

async function handleSubmit(values: Record<string, any>) {
  let fileUrl: string | null = null
  if (values.url instanceof File) {
    fileUrl = await uploadFile(values.url)
  }
  const payload = {
    ...values,
  }
  await createData(payload)
  router.push('/script-template')
}
</script>

<template>
  <div class="max-w-xl mx-auto mt-8">
    <h1 class="text-xl font-bold mb-4">{{ $t('add_new') }}</h1>
    <BaseForm :initial="initial" :fields="fields" :onSubmit="handleSubmit" />
  </div>
</template>
