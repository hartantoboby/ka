import { h } from 'vue'
import { useRouter } from 'vue-router'
import type { ColumnDef, Row } from '@tanstack/vue-table'
import { ArrowUpDown, ArrowUpIcon, ArrowDownIcon } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import type { DataInterface } from '@/composables/useIncomingScript'
import { useI18n } from 'vue-i18n'
// import DropdownAction from '@/components/table/DataTableDropdown.vue'

// Turn columns into a function so we can use router
const baseUrl = useRuntimeConfig().public.apiBase
export const useIncomingScriptColumns = ({
  onSelect,
}: {
  onSelect?: (ids: number[]) => void
} = {}): ColumnDef<DataInterface>[] => {
  const router = useRouter()
  const { t } = useI18n()

  return [
    /** NOTE: CHECKBOX This part is used for checkbox, keep it */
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
    /** NOTE: END CHECKBOX */

    /** NOTE: CHANGE THIS PART ON EACH PAGE */
    {
      id: 'scriptTemplateName',
      accessorKey: 'scriptTemplateName',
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
      meta: {
        type: 'string',
        enableSearch: true,
        label: t('scriptTemplateName'),
        form: {
          inputType: 'select',
          required: true,
        }
      },
      enableSorting: true
    },
    {
      id: 'scriptNo',
      accessorKey: 'scriptNo',
      header: t('scriptNo'),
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
      id: 'senderOrgName',
      accessorKey: 'senderOrgName',
      header: t('senderOrgName'),
      meta: {
        type: 'string',
        enableSearch: true,
        form: {
          inputType: 'select',
          required: true,
        }
      },
    },
    {
      id: 'senderPositionName',
      accessorKey: 'senderPositionName',
      header: t('sender'),
      meta: {
        type: 'string',
        enableSearch: true,
        form: {
          inputType: 'select',
          required: true,
        }
      },
    },
    {
      id: 'urgencyLevel',
      accessorKey: 'urgencyLevel',
      header: t('urgencyLevel'),
      meta: {
        type: 'string',
        enableSearch: true,
        form: {
          inputType: 'select',
          required: true,
          options: [
            { value: 'low', label: t('low') },
            { value: 'medium', label: t('medium') },
            { value: 'high', label: t('high') },
          ],
        }
      },
    },
    {
      id: 'status',
      accessorKey: 'status',
      header: t('status'),
      meta: {
        type: 'string',
        enableSearch: true,
        form: {
          inputType: 'select',
          required: true,
          options: [
            { value: 'draft', label: t('draft') },
            { value: 'approval', label: t('approval') },
            { value: 'sent', label: t('sent') },
            { value: 'archived', label: t('archived') },
          ],
        }
      },
    },
    {
      id: 'maxResponseTimeMin',
      accessorKey: 'maxResponseTimeMin',
      header: t('maxResponseTimeMin'),
      meta: {
        type: 'string',
        enableSearch: false,
        form: {
          inputType: 'number',
          required: false,
        }
      },
    },
    {
      id: 'description',
      accessorKey: 'description',
      header: t('description'),
      meta: {
        type: 'string',
        visible: false,
        enableSearch: false,
        form: {
          inputType: 'textarea',
          required: false,
        }
      },
    },
    {
      id: 'note',
      accessorKey: 'note',
      header: t('note'),
      meta: {
        type: 'string',
        visible: false,
        enableSearch: false,
        form: {
          inputType: 'text',
          required: false,
        }
      },
    },
    {
      id: 'subject',
      accessorKey: 'subject',
      header: t('subject'),
      meta: {
        type: 'string',
        enableSearch: false,
        form: {
          inputType: 'text',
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
