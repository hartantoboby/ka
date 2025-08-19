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

const { config } = useRuntimeConfig()

const {
  getTemplateById,
  createTemplate,
  updateTemplate,
  uploadFile,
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
const loading = ref(false)
const error = ref('')
const form = ref({
  name: '',
  numberFormat: '',
  uniqueByUnit: false,
  resetCount: 'no_reset',
  url: null as File | string | null,
})
// file preview
const previewUrl = ref<string | null>(null);
const isImage = ref(false);
const baseUrl = useRuntimeConfig().public.apiBase

onMounted(async () => {
    if (props.mode === 'edit' && props.id) {
      try {
        loading.value = true
        const template = await getTemplateById(props.id)
        
        if (template) Object.assign(form.value, template)
        // previewUrl.value = baseUrl + '/' + form.value.url as string | null;

        if (form.value.url) {
          previewUrl.value = baseUrl + '/' + form.value.url

          // detect if it's an image by extension
          const lowerUrl = (form.value.url as string).toLowerCase()
          isImage.value = /\.(jpg|jpeg|png|gif|webp|svg)$/.test(lowerUrl)
        }

        console.log("form.value after fetch:", form.value);
      } catch (err: any) {
        error.value = err.message
      } finally {
        loading.value = false
      }
    }
})

const handleSubmit = async () => {
  loading.value = true
  try {
    let fileUrl: string | null = null
    if (form.value.url instanceof File) {
      fileUrl = await uploadFile(form.value.url)
    } else if (typeof form.value.url === 'string') {
      fileUrl = form.value.url // keep old URL when editing
    }

    console.log("fileUrl:", fileUrl);

    const payload = {
      ...form.value,
      url: fileUrl || "", // override with uploaded URL or keep string
    }

    console.log("Payload:", payload);

    if (props.mode === 'create') {
      await createTemplate(payload)
    } else if (props.mode === 'edit' && props.id) {
      await updateTemplate(props.id, payload)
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

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  // store in form
  form.value.url = file;

  // preview
  const reader = new FileReader();
  reader.onload = () => {
    previewUrl.value = reader.result as string;
    isImage.value = file.type.startsWith("image/");
  };
  reader.readAsDataURL(file);
}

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
            <Label>{{ $t('resetCount') }}</Label>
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

        <FormField name="file" label="URL">
          <Label>{{ $t('file_template') }}</Label>
          <Input 
            type="file"
            name="file"
            @change="onFileChange"
          />
          <div v-if="previewUrl" class="mt-2">
            <img v-if="isImage" :src="previewUrl" alt="Preview" class="max-h-40 rounded border" />
            <a v-else :href="previewUrl" target="_blank" class="text-white bg-black p-2 rounded">
              {{ $t('download') }}
            </a>
          </div>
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
