<script setup lang="ts" generic="TData, TValue">
import type { 
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  ExpandedState,
} from '@tanstack/vue-table'
import { toSnakeCase, valueUpdater } from '@/lib/utils'
import { computed, h, ref } from 'vue'

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import {
  FlexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  getExpandedRowModel,
  useVueTable,
} from '@tanstack/vue-table'

import { Label } from '@/components/ui/label'
import { FormField } from '@/components/ui/form'
import { ChevronDown } from 'lucide-vue-next'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import DataTablePagination from '@/components/table/DataTablePagination.vue'

// Props
const props = defineProps<{
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  fetchData?: (
    filters: Record<string, string>,
    page?: number,
    limit?: number,
    sorting?: SortingState
  ) => void
  sorting?: SortingState
  page?: number
  limit?: number
  total?: number // ✅ Add total here
}>()

const emit = defineEmits<{
  (e: 'update:sorting', value: SortingState): void
  (e: 'update:page', value: number): void
  (e: 'update:limit', value: number): void
}>()

// columns visibility
function getInitialVisibility<T>(columns: ColumnDef<T, any>[]) {
  return columns.reduce((acc, col) => {
    // only apply if meta.visible is explicitly set to false
    if (col.meta && (col.meta as any).visible === false) {
      acc[(col as any).accessorKey ?? col.id] = false
    }
    return acc
  }, {} as Record<string, boolean>)
}

// States
const sorting = ref<SortingState>(props.sorting ?? [])
const columnFilters = ref<ColumnFiltersState>([])
const columnVisibility = ref<VisibilityState>(getInitialVisibility(props.columns))
const rowSelection = ref({})
const expanded = ref<ExpandedState>({})
const filters = ref<Record<string, string>>({})
const currentPage = computed(() => props.page ?? 1)
const currentLimit = computed(() => props.limit ?? 10)

// Clear selection method (exposed to parent)
function clearSelection() {
  rowSelection.value = {}
}
defineExpose({ clearSelection })

// Table setup
const table = useVueTable({
  get data() { return props.data },
  get columns() { return props.columns },
  // REMOVE getPaginationRowModel() because server-side pagination handles it
  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getExpandedRowModel: getExpandedRowModel(),

  manualPagination: true, // ✅ Server-side mode
  manualSorting: true,    // ✅ Server-side sorting
  pageCount: Math.ceil((props.total ?? 0) / currentLimit.value), // ✅ for correct page display

  onSortingChange: (val) => {
    valueUpdater(val, sorting)
    emit('update:sorting', sorting.value)
    triggerFetch()
  },
  onColumnFiltersChange: updaterOrValue => valueUpdater(updaterOrValue, columnFilters),
  onColumnVisibilityChange: updaterOrValue => valueUpdater(updaterOrValue, columnVisibility),
  onRowSelectionChange: updaterOrValue => valueUpdater(updaterOrValue, rowSelection),
  onExpandedChange: updaterOrValue => valueUpdater(updaterOrValue, expanded),
  state: {
    get sorting() { return sorting.value },
    get columnFilters() { return columnFilters.value },
    get columnVisibility() { return columnVisibility.value },
    get rowSelection() { return rowSelection.value },
    get expanded() { return expanded.value },
    get pagination() { 
      return { pageIndex: currentPage.value - 1, pageSize: currentLimit.value }
    },
  },
})


// Debounce helper
function debounce<T extends (...args: any[]) => void>(fn: T, delay = 300): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => fn(...args), delay)
  }
}

// API trigger with safe types
const triggerFetch = debounce(() => {
  if (!props.fetchData) return
  props.fetchData(
    filters.value ?? {},       // ✅ Always an object
    currentPage.value ?? 1,
    currentLimit.value ?? 10,
    sorting.value ?? []
  )
}, 400)

// Searchable columns
const searchableColumns = computed(() =>
  props.columns.filter(col =>
    (col.meta as any)?.enableSearch && (col.meta as any)?.type === 'string'
  )
)
</script>

<template>
  <div>
    <!-- Search filters -->
    <div class="flex items-center flex-wrap gap-4 py-4">
      <div
        v-for="column in searchableColumns"
        :key="(column as any).accessorKey ?? column.id"
        class="max-w-sm"
      >
        <FormField
          :name="$t(((column as any).accessorKey ?? column.id))"
          :label="$t(((column as any).accessorKey ?? column.id))"
        >
          <Label class="mb-4">{{ $t(((column as any).accessorKey ?? column.id)) }}</Label>
          <Input
            :placeholder="`${$t('search')} ${$t(((column as any).accessorKey ?? column.id))}...`"
            v-model="filters[(column as any).accessorKey ?? column.id]"
            @input="triggerFetch"
          />
        </FormField>
      </div>

      <!-- Column visibility toggle -->
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="outline" class="ml-auto">
            {{ $t('columns') }}
            <ChevronDown class="w-4 h-4 ml-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuCheckboxItem
            v-for="column in table.getAllColumns().filter((column) => column.getCanHide())"
            :key="column.id"
            class="capitalize"
            :modelValue="column.getIsVisible()"
            @update:modelValue="(value) => column.toggleVisibility(!!value)"
          >
            {{ column.id }}
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>

    <!-- Data table -->
    <div class="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
            <TableHead v-for="header in headerGroup.headers" :key="header.id">
              <FlexRender
                v-if="!header.isPlaceholder"
                :render="header.column.columnDef.header"
                :props="header.getContext()"
              />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="table.getRowModel().rows?.length">
            <template v-for="row in table.getRowModel().rows" :key="row.id">
              <TableRow :data-state="row.getIsSelected() ? 'selected' : undefined">
                <TableCell v-for="cell in row.getVisibleCells()" :key="cell.id">
                  <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
                </TableCell>
              </TableRow>
              <TableRow v-if="row.getIsExpanded()">
                <TableCell :colspan="row.getAllCells().length">
                  {{ JSON.stringify(row.original) }}
                </TableCell>
              </TableRow>
            </template>
          </template>
          <template v-else>
            <TableRow>
              <TableCell :colSpan="props.columns.length" class="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          </template>
        </TableBody>
      </Table>
    </div>

    <!-- Pagination -->
    <DataTablePagination
      :table="table"
      :page="currentPage"
      :limit="currentLimit"
      :total="total"
      @update:page="(val) => { emit('update:page', val); triggerFetch() }"
      @update:limit="(val) => { emit('update:limit', val); triggerFetch() }"
    />
  </div>
</template>
