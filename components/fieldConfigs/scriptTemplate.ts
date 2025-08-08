import { h } from 'vue'
import { useRouter } from 'vue-router'
import type { ColumnDef, Row } from '@tanstack/vue-table'
import { ArrowUpDown, ArrowUpIcon, ArrowDownIcon } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import type { ScriptTemplate } from '@/composables/useScriptTemplates'
import { useI18n } from 'vue-i18n'
// import DropdownAction from '@/components/table/DataTableDropdown.vue'

// Turn columns into a function so we can use router
export const useScriptTemplateColumns = ({
  onSelect,
}: {
  onSelect?: (ids: number[]) => void
} = {}): ColumnDef<ScriptTemplate>[] => {
  const router = useRouter()
  const { t } = useI18n()

  return [
    {
      id: 'select',
      header: ({ table }) =>
        h(Checkbox, {
          modelValue: table.getIsAllPageRowsSelected(),
          indeterminate: table.getIsSomePageRowsSelected(),
          'onUpdate:modelValue': (value: boolean | "indeterminate") => {
            table.toggleAllPageRowsSelected(!!value)
            if (onSelect) {
              const selected = table.getSelectedRowModel().rows.map(r => r.original.id)
              onSelect(selected)
            }
          },
          ariaLabel: 'Select all',
        }),
      cell: ({ row, table }) =>
        h(Checkbox, {
          modelValue: row.getIsSelected(),
          indeterminate: row.getIsSomeSelected?.(),
          'onUpdate:modelValue': (value: boolean | "indeterminate") => {
            row.toggleSelected(!!value)
            if (onSelect) {
              const selected = table.getSelectedRowModel().rows.map(r => r.original.id)
              onSelect(selected)
            }
          },
          ariaLabel: 'Select row',
        }),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'name',
      header: ({ column }) =>
        h(
          Button,
          {
            variant: 'ghost',
            onClick: () => column.toggleSorting(column.getIsSorted() === 'asc'),
          },
          () => [
            t('name'),
            column.getIsSorted() === 'asc'
              ? h(ArrowUpIcon, { class: 'ml-2 h-4 w-4' })
              : column.getIsSorted() === 'desc'
              ? h(ArrowDownIcon, { class: 'ml-2 h-4 w-4' })
              : h(ArrowUpDown, { class: 'ml-2 h-4 w-4 text-muted-foreground' }),
          ]
        ),
      cell: ({ row }: { row: Row<ScriptTemplate> }) => row.getValue('name'),
      meta: {
        type: 'string',
        enableSearch: true,
      },
      enableSorting: true
    },
    {
      accessorKey: 'numberFormat',
      header: t('number_format'),
      cell: ({ row }: { row: Row<ScriptTemplate> }) =>
        h('div', { class: 'truncate w-[300px]' }, row.getValue('numberFormat')),
      meta: {
        type: 'string',
        enableSearch: true,
        lang: 'number_format',
      },
    },
    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => {
        const template = row.original
        return h('div', { class: 'flex gap-2' }, [
          // Optional dropdown
          // h('div', { class: 'relative' }, h(DropdownAction, { template })),

          h(
            Button,
            {
              class: 'hover:underline',
              onClick: () => router.push(`/script-template/${template.id}/edit`),
            },
            () => t('edit')
          ),
        ])
      },
    },
  ]
}
