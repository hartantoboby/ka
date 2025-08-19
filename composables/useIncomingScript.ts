import { ref } from 'vue'
import { useApi } from '@/composables/useApi'

/** NOTE: Change this part on new page */
export interface DataInterface {
  id: number
  scriptTemplateId: number
  scriptTemplateName: string
  scriptNo: string
  outgoingScriptId?: number
  relatedIncomingScriptId?: number
  senderOrgID: number
  senderOrgName: string
  senderPositionId: number
  senderPositionName: string
  urgencyLevel: string
  referenceScriptNo?: string
  status: string
  maxResponseTimeMin: number
  description: string
  note: string
  subject: string
}
/** NOTE: END change */

const pageInfo = 'incoming-scripts'
const apiEndpoint = `/${pageInfo}`

export function useComposable() {
  const { $api } = useNuxtApp()
  const data = ref<DataInterface[]>([])
  const total = ref(0)
  const page = ref(1)
  const limit = ref(10)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const api = useApi()

  const fetchData = async (params?: {
    page?: number
    limit?: number
    filters?: Record<string, string>
    sortBy?: string
    sortDir?: 'asc' | 'desc'
  }) => {
    loading.value = true
    error.value = null

    try {
      const res = await api<{
        data: DataInterface[]
        total: number
        page: number
      }>(apiEndpoint, {
        method: 'GET',
        query: {
          page: params?.page ?? page.value,
          limit: params?.limit ?? limit.value,
          ...params?.filters,
          sortBy: params?.sortBy,
          sortDir: params?.sortDir,
        },
      })

      data.value = res.data
      total.value = res.total
      page.value = res.page
    } catch (err: any) {
      error.value = err.message || `Failed to fetch ${pageInfo}`
    } finally {
      loading.value = false
    }
  }

  const getDataById = async (id: string | number): Promise<DataInterface | null> => {
    try {
      const res = await api<DataInterface[] | DataInterface>(`${apiEndpoint}/${id}`, {
        method: 'GET'
      })
      return Array.isArray(res) ? res[0] ?? null : res
    } catch (err) {
      throw new Error(`Failed to fetch ${pageInfo} by ID`)
    }
  }

  const createData = async (payload: Partial<DataInterface>) => {
    return await api(apiEndpoint, {
      method: 'POST',
      body: payload
    })
  }

  const updateData = async (id: number | string, payload: Partial<DataInterface>) => {
    return await api(`${apiEndpoint}/${id}`, {
      method: 'PUT',
      body: payload
    })
  }

  const deleteData = async (ids: number[]) => {
    if (!ids.length) return

    try {
      await api(apiEndpoint, {
        method: 'DELETE',
        body: { ids }
      })
    } catch (err: any) {
      throw new Error(err.message || `Failed to delete ${pageInfo}`)
    }
  }

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)

    const res = await api<{ filename: string }>('/upload', {
      method: 'POST',
      body: formData,
      // ❌ remove this:
      // headers: { 'Content-Type': 'multipart/form-data' }
      // ✅ let the browser set Content-Type automatically
    })

    return 'preview/' + res.filename
  }


  return {
    data,
    total,
    page,
    limit,
    loading,
    error,
    fetchData,
    getDataById,
    createData,
    updateData,
    deleteData,
    uploadFile
  }
}
