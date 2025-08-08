<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useApi } from '@/lib/api'
import { useScriptTemplates } from '@/composables/useScriptTemplates'
import { Button } from "@/components/ui/button"
import { FormField, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '#components'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '#components'
import { RadioGroup, RadioGroupItem } from '#components'

const {
  getTemplateById,
  createTemplate,
  updateTemplate
} = useScriptTemplates()

const props = defineProps<{
  id?: string | number
  initial?: Partial<Record<string, any>>
  mode: 'create' | 'edit'
}>()

const emit = defineEmits<{
  (e: 'success'): void
}>()

const router = useRouter()
const api = useApi()

const loading = ref(false)
const error = ref('')
const form = ref({
  name: '',
  numberFormat: '',
  uniqueByUnit: false,
  resetCount: 'no_reset',
  url: '',
})

onMounted(async () => {
    if (props.mode === 'edit' && props.id) {
        try {
        loading.value = true
        const template = await getTemplateById(props.id)
        if (template) Object.assign(form.value, template)
        } catch (err: any) {
        error.value = err.message
        } finally {
        loading.value = false
        }
    }
})

const handleSubmit = async () => {
  try {
    loading.value = true
    if (props.mode === 'create') {
      await createTemplate(form.value)
    } else if (props.mode === 'edit' && props.id) {
      await updateTemplate(props.id, form.value)
    }
    emit('success')
  } catch (err: any) {
    error.value = err.message || 'Failed to submit'
  } finally {
    loading.value = false
  }
}

const uniqueByUnitString = computed({
  get: () => form.value.uniqueByUnit ? 'true' : 'false',
  set: (val: string) => {
    form.value.uniqueByUnit = val === 'true'
  }
})

</script>

<template>
  <div>
    <form @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="error" class="text-red-500 text-sm">{{ error }}</div>

        <FormField name="name" label="Name" required>
            <Label>{{ $t('name') }}</Label>
            <Input type="text" v-model="form.name" :placeholder="$t('name')" />
            <FormMessage v-if="!form.name">Name is required</FormMessage>
        </FormField>

        <FormField name="numberFormat" label="Number Format">
            <Label>{{ $t('number_format') }}</Label>
            <Input type="text" v-model="form.numberFormat" :placeholder="$t('number_format')" />
        </FormField>

        <FormField name="resetCount" label="Reset Count">
            <Label>{{ $t('reset_count') }}</Label>
            <Select v-model="form.resetCount">
                <SelectTrigger class="w-[140px]">
                <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="no_reset">{{ $t('no_reset') }}</SelectItem>
                    <SelectItem value="year">{{ $t('year') }}</SelectItem>
                    <SelectItem value="month">{{ $t('month') }}</SelectItem>
                </SelectContent>
            </Select>
        </FormField>

        <FormField name="url" label="URL">
            <Label>{{ $t('file_template') }}</Label>
            <Input type="file" v-model="form.url" :placeholder="$t('file_template')" />
        </FormField>

        <FormField name="uniqueByUnit">
            <Label>{{ $t('unique_by_unit') }}</Label>
            <RadioGroup v-model="uniqueByUnitString" class="mt-2">
                <div class="flex items-center space-x-2">
                <RadioGroupItem id="option-one" value="true" />
                <Label for="option-one">{{ $t('yes') }}</Label>
                </div>
                <div class="flex items-center space-x-2">
                <RadioGroupItem id="option-two" value="false" />
                <Label for="option-two">{{ $t('no') }}</Label>
                </div>
            </RadioGroup>
        </FormField>

        <div class="flex space-x-2">
          <Button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? 'Saving...' : (mode === 'create' ? $t('add_new') : $t('update')) }}
          </Button>

          <Button variant="destructive" @click="router.back()">
            {{$t('cancel')}}
          </Button>
        </div>
    </form>
  </div>
</template>
