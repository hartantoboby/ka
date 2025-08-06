<script setup lang="ts">
import { onMounted } from 'vue'
import { useScriptTemplates } from '@/composables/useScriptTemplates'
import { useRouter } from 'vue-router'
import DataTable from '@/components/table/DataTable.vue'
// import { columns } from '@/components/fieldConfigs/scriptTemplate'
import { useScriptTemplateColumns } from '@/components/fieldConfigs/scriptTemplate'
import { Button } from '#components'

const handleSelection = (ids: number[]) => {
    selectedIds.value = ids
    console.log(selectedIds.value)
}
const columns = useScriptTemplateColumns({ onSelect: handleSelection })
const router = useRouter()

const {
  data: templates,
  total,
  page,
  limit,
  fetchTemplates,
  loading,
  deleteTemplates
} = useScriptTemplates()

const selectedIds = ref<number[]>([])

const handleCreate = () => {
  router.push('/script-template/new')
}

const handleDeleteSelected = async () => {
  if (selectedIds.value.length === 0) return

  const confirmed = confirm(`Delete ${selectedIds.value.length} selected items?`)
  if (!confirmed) return

  try {
    await deleteTemplates(selectedIds.value)
    selectedIds.value = []
    await fetchTemplates()
  } catch (err: any) {
    alert(err.message || 'Failed to delete')
  }
}

onMounted(() => {
  fetchTemplates()
})
</script>

<template>
  <div>
    <h1 class="text-xl font-semibold mb-4">{{ $t('script_template') }}</h1>
    <!-- Action Buttons -->
    <div class="flex items-center">
      <Button @click="handleCreate" class="mr-4">
        + {{ $t('add_new') }}
      </Button>
      <Button
        variant="destructive"
        :disabled="selectedIds.length === 0"
        @click="handleDeleteSelected"
      >
        {{ $t('delete_selected') }}
      </Button>
    </div>

    <!-- Data Table -->
    <DataTable :columns="columns" :data="templates" />
    <div v-if="loading" class="mt-4 text-gray-500">Loading...</div>
  </div>
</template>