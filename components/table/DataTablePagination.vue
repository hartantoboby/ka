<script setup lang="ts" generic="TData">
import type { Table } from '@tanstack/vue-table'
import {
  ChevronRightIcon,
  ChevronLeftIcon,
  ChevronsRightIcon,
  ChevronsLeftIcon,
} from 'lucide-vue-next'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { computed, ref, watch } from 'vue'

const props = defineProps<{
  table: Table<TData>
  page: number
  limit: number
  total?: number
}>()

const emit = defineEmits<{
  (e: 'update:page', value: number): void
  (e: 'update:limit', value: number): void
}>()

console.log("total", props.total)
console.log("limit", props.limit)

const totalPages = computed(() =>
  props.total && props.limit ? Math.ceil(props.total / props.limit) : 1
)

console.log("totalPages", totalPages)

// For jump-to-page input
const pageInput = ref(props.page)

watch(() => props.page, (val) => {
  pageInput.value = val
})
</script>

<template>
  <div class="flex items-center justify-between px-2 mt-4">
    <!-- Row selection info -->
    <div class="flex-1 text-sm text-muted-foreground">
      {{ table.getFilteredSelectedRowModel().rows.length }} {{ $t('of') }}
      {{ table.getFilteredRowModel().rows.length }} {{ $t('rows_selected') }}
    </div>

    <!-- Pagination Controls -->
    <div class="flex items-center space-x-6 lg:space-x-8">
      <!-- Rows per page -->
      <div class="flex items-center space-x-2">
        <p class="text-sm font-medium">{{ $t('rows_per_page') }}</p>
        <Select
          :model-value="String(limit)"
          @update:model-value="val => {
            emit('update:limit', Number(val))
            emit('update:page', 1) // ✅ Reset to page 1
          }"
        >
          <SelectTrigger class="h-8 w-[70px]">
            <SelectValue :placeholder="String(limit)" />
          </SelectTrigger>
          <SelectContent side="top">
            <SelectItem
              v-for="pageSize in [10, 20, 30, 40, 50]"
              :key="pageSize"
              :value="String(pageSize)"
            >
              {{ pageSize }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <!-- Page info -->
      <div class="flex w-[160px] items-center justify-center text-sm font-medium">
        {{ $t('page') }} {{ page }} {{ $t('of') }} {{ totalPages }}
      </div>

      <!-- Jump to page -->
      <div class="flex items-center gap-2">
        <span class="text-sm">{{ $t('go_to_page') }}</span>
        <input
          type="number"
          min="1"
          :max="totalPages"
          class="w-16 border rounded px-2 py-1 text-sm"
          v-model.number="pageInput"
          @change="emit('update:page', pageInput)"
        />
      </div>

      <!-- Navigation buttons -->
      <div class="flex items-center space-x-2">
        <Button
          variant="outline"
          class="hidden h-8 w-8 p-0 lg:flex"
          :disabled="page <= 1"
          @click="emit('update:page', 1)"
        >
          <span class="sr-only">{{ $t('go_to') + ' ' + $t('first_page') }}</span>
          <ChevronsLeftIcon class="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          class="h-8 w-8 p-0"
          :disabled="page <= 1"
          @click="emit('update:page', page - 1)"
        >
          <span class="sr-only">{{ $t('go_to') + ' ' + $t('previous_page') }}</span>
          <ChevronLeftIcon class="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          class="h-8 w-8 p-0"
          :disabled="page >= totalPages"
          @click="emit('update:page', page + 1)"
        >
          <span class="sr-only">{{ $t('go_to') + ' ' + $t('next_page') }}</span>
          <ChevronRightIcon class="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          class="hidden h-8 w-8 p-0 lg:flex"
          :disabled="page >= totalPages"
          @click="emit('update:page', totalPages)"
        >
          <span class="sr-only">{{ $t('go_to') + ' ' + $t('last_page') }}</span>
          <ChevronsRightIcon class="h-4 w-4" />
        </Button>
      </div>
    </div>
  </div>
</template>
