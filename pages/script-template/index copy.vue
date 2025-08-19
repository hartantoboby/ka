<script setup lang="ts">
import { onMounted } from 'vue'
import { useScriptTemplates } from '@/composables/useScriptTemplates'
import { useRouter } from 'vue-router'
import DataTable from '@/components/table/DataTable.vue'
// import { columns } from '@/components/fieldConfigs/scriptTemplate'
import { useScriptTemplateColumns } from '@/components/fieldConfigs/scriptTemplate'
import { Button } from '#components'
import type { SortingState } from '@tanstack/vue-table'

const handleSelection = (ids: number[]) => {
    selectedIds.value = ids
    console.log(selectedIds.value)
}
const columns = useScriptTemplateColumns({ onSelect: handleSelection })
const router = useRouter()
const limit = ref(10)
const sorting = ref<SortingState>([])
const filters = ref<Record<string, string>>({})
const dataTableRef = ref()

const {
  data: templates,
  fetchTemplates,
  loading,
  deleteTemplates,
  total,
  page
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

    // ✅ Reset checkbox selection
    dataTableRef.value?.clearSelection()
  } catch (err: any) {
    alert(err.message || 'Failed to delete')
  }
}

onMounted(() => {
  fetchTemplates()
})

// Handler passed to DataTable
const fetchFilteredTemplates = async (
  newFilters = filters.value,
  newPage = page.value,
  newLimit = limit.value,
  newSorting = sorting.value,
) => {
  filters.value = newFilters
  page.value = newPage
  limit.value = newLimit
  sorting.value = newSorting

  const sort = sorting.value[0]
  await fetchTemplates({
    filters: filters.value,
    page: page.value,
    limit: limit.value,
    sortBy: sort?.id,
    sortDir: sort?.desc ? 'desc' : 'asc',
  })
}

watch([page, limit, sorting], ([newPage, newLimit, newSorting]) => {
  fetchFilteredTemplates(filters.value, newPage, newLimit, newSorting)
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
    <DataTable
      ref="dataTableRef"
      :columns="columns"
      :data="templates"
      :total="total" 
      :fetchData="fetchFilteredTemplates"
      :sorting="sorting"
      :page="page"
      :limit="limit"
      @update:sorting="val => { sorting = val; fetchFilteredTemplates() }"
      @update:page="val => page = val"
      @update:limit="val => limit = val"
    />

    <div v-if="loading" class="mt-4 text-gray-500">Loading...</div>
  </div>
</template>