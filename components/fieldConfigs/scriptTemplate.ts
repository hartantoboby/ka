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
const baseUrl = useRuntimeConfig().public.apiBase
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
      id: 'name',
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
        form: {
          inputType: 'text',
          required: true,
          label: 'Name',
        }
      },
      enableSorting: true
    },
    {
      id: 'numberFormat',
      accessorKey: 'numberFormat',
      header: t('numberFormat'),
      cell: ({ row }: { row: Row<ScriptTemplate> }) =>
        h('div', { class: 'truncate w-[300px]' }, row.getValue('numberFormat')),
      meta: {
        type: 'string',
        enableSearch: true,
        lang: 'number_format',
        form: {
          inputType: 'text',
          required: true,
        }
      },
    },
    {
      id: 'resetCount',
      accessorKey: 'resetCount',
      header: t('resetCount'),
      meta: {
        type: 'string',
        enableSearch: false,
        visible: false, // Hide by default, can be toggled in UI
        form: {
          inputType: 'select',
          options: [
            { value: 'no_reset', label: t('no_reset') },
            { value: 'year', label: t('year') },
            { value: 'month', label: t('month') },
          ],
          required: true,
        }
      },
    },
    {
      accessorKey: 'url',
      header: t('file_template'),
      cell: ({ row }) => {
        const template = row.original
        return h('div', { class: 'flex gap-2' }, [
          // Optional dropdown
          // h('div', { class: 'relative' }, h(DropdownAction, { template })),

          h(
            Button,
            {
              class: 'hover:underline',
              onClick: () => {
                // trigger download
                const link = document.createElement('a')
                link.href = baseUrl + '/' + template.url
                console.log("Downloading template from:", template.url)
                link.download = template.name || 'download' // optional: default filename
                link.target = '_blank' // open in new tab if browser blocks direct download
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
              },
            },
            () => t('download')
          ),
        ])
      },
      meta: {
        type: 'string',
        enableSearch: false,
        form: {
          inputType: 'file',
          required: true,
        }
      },
    },
    {
      id: 'uniqueByUnit',
      accessorKey: 'uniqueByUnit',
      header: t('uniqueByUnit'),
      meta: {
        type: 'string',
        enableSearch: false,
        visible: false, // Hide by default, can be toggled in UI
        lang: 'uniqueByUnit',
        form: {
          inputType: 'radio',
          options: [
            { value: 'true', label: t('yes') },
            { value: 'false', label: t('no') },
          ],
          required: true,
        }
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
