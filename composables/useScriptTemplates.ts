import { ref } from 'vue'
import { useApi } from '@/composables/useApi'

export interface ScriptTemplate {
  id: number
  name: string
  description: string
  url: string
  numberFormat: string
  resetCount: string
  uniqueByUnit: boolean
  // Add more fields as needed
}

export function useScriptTemplates() {
  const data = ref<ScriptTemplate[]>([])
  const total = ref(0)
  const page = ref(1)
  const limit = ref(10)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const api = useApi()

  const fetchTemplates = async (params?: {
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
        data: ScriptTemplate[]
        total: number
        page: number
      }>('/script-templates', {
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
      error.value = err.message || 'Failed to fetch script templates.'
    } finally {
      loading.value = false
    }
  }

  const getTemplateById = async (id: string | number): Promise<ScriptTemplate | null> => {
    try {
      const res = await api<ScriptTemplate[] | ScriptTemplate>(`/script-templates/${id}`, {
        method: 'GET'
      })
      return Array.isArray(res) ? res[0] ?? null : res
    } catch (err) {
      throw new Error('Failed to fetch template by ID')
    }
  }

  const createTemplate = async (payload: Partial<ScriptTemplate>) => {
    return await api('/script-templates', {
      method: 'POST',
      body: payload
    })
  }

  const updateTemplate = async (id: number | string, payload: Partial<ScriptTemplate>) => {
    return await api(`/script-templates/${id}`, {
      method: 'PUT',
      body: payload
    })
  }

  const deleteTemplates = async (ids: number[]) => {
    if (!ids.length) return

    try {
      await api('/script-templates', {
        method: 'DELETE',
        body: { ids }
      })
    } catch (err: any) {
      throw new Error(err.message || 'Failed to delete templates')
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
    fetchTemplates,
    getTemplateById,
    createTemplate,
    updateTemplate,
    deleteTemplates,
    uploadFile
  }
}
